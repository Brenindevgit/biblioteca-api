const EmprestimoService = require('../../src/application/services/EmprestimoService');
const EmprestimoFactoryRegistry = require('../../src/domain/factories/EmprestimoFactoryRegistry');
const Livro = require('../../src/domain/entities/Livro');
const Usuario = require('../../src/domain/entities/Usuario');
const Emprestimo = require('../../src/domain/entities/Emprestimo');

const AGORA = new Date('2026-03-10T12:00:00Z');
const dias = (n) => new Date(AGORA.getTime() + n * 86400000);

const novoLivro = (q = 2) =>
  new Livro({
    id: 1,
    titulo: 'T',
    autor: 'A',
    isbn: '9788535911664',
    categoria: 'C',
    quantidadeDisponivel: q,
  });
const novoUsuario = (tipo = 'aluno') =>
  new Usuario({ id: 1, nome: 'N', matricula: 'M', email: 'a@b.com', tipo });
const emAberto = (vencimentoEmDias, id = 10) =>
  new Emprestimo({
    id,
    livroId: 9,
    usuarioId: 1,
    dataEmprestimo: dias(-10),
    dataPrevistaDevolucao: dias(vencimentoEmDias),
  });

// Mocks (isolam o service das dependências reais)
function montar({ livro = novoLivro(), usuario = novoUsuario(), abertos = [] } = {}) {
  const repos = {
    livroRepository: {
      buscarPorId: jest.fn().mockResolvedValue(livro),
      atualizar: jest.fn(async (l) => l),
    },
    usuarioRepository: { buscarPorId: jest.fn().mockResolvedValue(usuario) },
    emprestimoRepository: {
      buscarEmAbertoPorUsuario: jest.fn().mockResolvedValue(abertos),
      criar: jest.fn(async (e) => ({ ...e, id: 99 })),
      atualizar: jest.fn(async (e) => e),
      buscarPorId: jest.fn(),
      listar: jest.fn(),
    },
  };
  const service = new EmprestimoService({
    ...repos,
    factoryRegistry: new EmprestimoFactoryRegistry(),
    clock: () => AGORA,
  });
  return { service, ...repos, livro };
}

describe('EmprestimoService.realizarEmprestimo', () => {
  it('cria empréstimo de aluno com prazo de 7 dias e baixa o estoque', async () => {
    const { service, livroRepository, emprestimoRepository, livro } = montar();
    const r = await service.realizarEmprestimo({ livroId: 1, usuarioId: 1 });
    expect(r.dataPrevistaDevolucao).toEqual(dias(7));
    expect(emprestimoRepository.criar).toHaveBeenCalledTimes(1);
    expect(livro.quantidadeDisponivel).toBe(1);
    expect(livroRepository.atualizar).toHaveBeenCalledWith(livro);
  });

  it('professor recebe prazo de 14 dias', async () => {
    const { service } = montar({ usuario: novoUsuario('professor') });
    const r = await service.realizarEmprestimo({ livroId: 1, usuarioId: 1 });
    expect(r.dataPrevistaDevolucao).toEqual(dias(14));
  });

  it('bloqueia usuário com devolução atrasada (e marca como atrasado)', async () => {
    const atrasado = emAberto(-2);
    const { service, emprestimoRepository } = montar({ abertos: [atrasado] });
    await expect(service.realizarEmprestimo({ livroId: 1, usuarioId: 1 })).rejects.toThrow(
      'atrasadas',
    );
    expect(atrasado.status).toBe('atrasado');
    expect(emprestimoRepository.atualizar).toHaveBeenCalledWith(atrasado);
    expect(emprestimoRepository.criar).not.toHaveBeenCalled();
  });

  it('bloqueia o 4º empréstimo simultâneo', async () => {
    const abertos = [emAberto(3, 1), emAberto(3, 2), emAberto(3, 3)];
    const { service } = montar({ abertos });
    await expect(service.realizarEmprestimo({ livroId: 1, usuarioId: 1 })).rejects.toThrow(
      'Limite de 3',
    );
  });

  it('permite o 3º empréstimo', async () => {
    const { service } = montar({ abertos: [emAberto(3, 1), emAberto(3, 2)] });
    await expect(service.realizarEmprestimo({ livroId: 1, usuarioId: 1 })).resolves.toBeDefined();
  });

  it('falha sem exemplares disponíveis', async () => {
    const { service, emprestimoRepository } = montar({ livro: novoLivro(0) });
    await expect(service.realizarEmprestimo({ livroId: 1, usuarioId: 1 })).rejects.toThrow(
      'exemplares',
    );
    expect(emprestimoRepository.criar).not.toHaveBeenCalled();
  });

  it('retorna 404 para usuário ou livro inexistente', async () => {
    const a = montar();
    a.usuarioRepository.buscarPorId.mockResolvedValue(null);
    await expect(a.service.realizarEmprestimo({ livroId: 1, usuarioId: 1 })).rejects.toThrow(
      'Usuário não encontrado',
    );
    const b = montar();
    b.livroRepository.buscarPorId.mockResolvedValue(null);
    await expect(b.service.realizarEmprestimo({ livroId: 1, usuarioId: 1 })).rejects.toThrow(
      'Livro não encontrado',
    );
  });
});

describe('EmprestimoService.devolver', () => {
  it('marca como devolvido e incrementa o estoque do livro', async () => {
    const ctx = montar({ livro: novoLivro(1) });
    ctx.emprestimoRepository.buscarPorId.mockResolvedValue(emAberto(3, 5));
    const r = await ctx.service.devolver(5);
    expect(r.status).toBe('devolvido');
    expect(ctx.livro.quantidadeDisponivel).toBe(2);
    expect(ctx.livroRepository.atualizar).toHaveBeenCalledWith(ctx.livro);
  });

  it('não permite devolver duas vezes', async () => {
    const ctx = montar();
    const e = emAberto(3, 5);
    e.devolver(AGORA);
    ctx.emprestimoRepository.buscarPorId.mockResolvedValue(e);
    await expect(ctx.service.devolver(5)).rejects.toThrow('já foi devolvido');
  });

  it('retorna 404 se o empréstimo não existe', async () => {
    const ctx = montar();
    ctx.emprestimoRepository.buscarPorId.mockResolvedValue(null);
    await expect(ctx.service.devolver(5)).rejects.toThrow('Empréstimo não encontrado');
  });
});

describe('EmprestimoService.listar', () => {
  it('atualiza o status dos vencidos ao listar', async () => {
    const ctx = montar();
    const vencido = emAberto(-1);
    ctx.emprestimoRepository.listar.mockResolvedValue([vencido]);
    const r = await ctx.service.listar({});
    expect(r[0].status).toBe('atrasado');
  });

  // Regressão: o filtro de status era aplicado no banco ANTES de sincronizar os atrasos.
  // Um empréstimo vencido, mas ainda gravado como "ativo", sumia de ?status=atrasado
  // e aparecia em ?status=ativo.
  describe('filtro por status (regressão do filtro de atrasados)', () => {
    function comRepositorioQueFiltra(registros) {
      const ctx = montar();
      ctx.emprestimoRepository.listar.mockImplementation(async ({ status } = {}) =>
        registros.filter((e) => !status || e.status === status),
      );
      return ctx;
    }

    it('status=atrasado inclui vencidos ainda gravados como "ativo"', async () => {
      const vencido = emAberto(-1, 1);
      const emDia = emAberto(3, 2);
      const ctx = comRepositorioQueFiltra([vencido, emDia]);
      const r = await ctx.service.listar({ status: 'atrasado' });
      expect(r.map((e) => e.id)).toEqual([1]);
      expect(r[0].status).toBe('atrasado');
      expect(ctx.emprestimoRepository.atualizar).toHaveBeenCalledWith(vencido);
    });

    it('status=ativo não retorna empréstimos vencidos', async () => {
      const ctx = comRepositorioQueFiltra([emAberto(-1, 1), emAberto(3, 2)]);
      const r = await ctx.service.listar({ status: 'ativo' });
      expect(r.map((e) => e.id)).toEqual([2]);
      expect(r.every((e) => e.status === 'ativo')).toBe(true);
    });

    it('status=devolvido continua filtrando normalmente', async () => {
      const devolvido = emAberto(3, 3);
      devolvido.devolver(AGORA);
      const ctx = comRepositorioQueFiltra([emAberto(-1, 1), devolvido]);
      const r = await ctx.service.listar({ status: 'devolvido' });
      expect(r.map((e) => e.id)).toEqual([3]);
    });
  });
});
