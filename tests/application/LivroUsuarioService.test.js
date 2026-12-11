const LivroService = require('../../src/application/services/LivroService');
const UsuarioService = require('../../src/application/services/UsuarioService');
const Livro = require('../../src/domain/entities/Livro');
const Usuario = require('../../src/domain/entities/Usuario');

const dadosLivro = {
  titulo: 'T',
  autor: 'A',
  isbn: '9788535911664',
  categoria: 'C',
  quantidadeDisponivel: 1,
};
const dadosUsuario = { nome: 'N', matricula: 'M1', email: 'a@b.com', tipo: 'aluno' };

describe('LivroService', () => {
  const repo = () => ({
    buscarPorIsbn: jest.fn().mockResolvedValue(null),
    buscarPorId: jest.fn(),
    criar: jest.fn(async (l) => ({ ...l, id: 1 })),
    atualizar: jest.fn(async (l) => l),
    remover: jest.fn(),
    listar: jest.fn().mockResolvedValue([]),
  });

  it('cria livro', async () => {
    const r = repo();
    const livro = await new LivroService({ livroRepository: r }).criar(dadosLivro);
    expect(livro.id).toBe(1);
  });
  it('rejeita ISBN duplicado', async () => {
    const r = repo();
    r.buscarPorIsbn.mockResolvedValue(new Livro({ ...dadosLivro, id: 7 }));
    await expect(new LivroService({ livroRepository: r }).criar(dadosLivro)).rejects.toThrow(
      'ISBN',
    );
  });
  it('retorna 404 ao buscar inexistente', async () => {
    const r = repo();
    r.buscarPorId.mockResolvedValue(null);
    await expect(new LivroService({ livroRepository: r }).buscarPorId(1)).rejects.toThrow(
      'não encontrado',
    );
  });
  it('atualiza e remove livro existente', async () => {
    const r = repo();
    r.buscarPorId.mockResolvedValue(new Livro({ ...dadosLivro, id: 1 }));
    const s = new LivroService({ livroRepository: r });
    const atualizado = await s.atualizar(1, { ...dadosLivro, titulo: 'Novo' });
    expect(atualizado.titulo).toBe('Novo');
    await s.remover(1);
    expect(r.remover).toHaveBeenCalledWith(1);
  });
  it('lista livros', async () => {
    const r = repo();
    await new LivroService({ livroRepository: r }).listar({ categoria: 'C' });
    expect(r.listar).toHaveBeenCalledWith({ categoria: 'C' });
  });
});

describe('UsuarioService', () => {
  const repo = () => ({
    buscarPorMatricula: jest.fn().mockResolvedValue(null),
    buscarPorEmail: jest.fn().mockResolvedValue(null),
    buscarPorId: jest.fn(),
    criar: jest.fn(async (u) => ({ ...u, id: 1 })),
    atualizar: jest.fn(async (u) => u),
    remover: jest.fn(),
    listar: jest.fn().mockResolvedValue([]),
  });

  it('cria usuário', async () => {
    const u = await new UsuarioService({ usuarioRepository: repo() }).criar(dadosUsuario);
    expect(u.id).toBe(1);
  });
  it('rejeita matrícula e e-mail duplicados', async () => {
    const r = repo();
    r.buscarPorMatricula.mockResolvedValue(new Usuario({ ...dadosUsuario, id: 9 }));
    await expect(new UsuarioService({ usuarioRepository: r }).criar(dadosUsuario)).rejects.toThrow(
      'matrícula',
    );
    const r2 = repo();
    r2.buscarPorEmail.mockResolvedValue(new Usuario({ ...dadosUsuario, id: 9 }));
    await expect(new UsuarioService({ usuarioRepository: r2 }).criar(dadosUsuario)).rejects.toThrow(
      'e-mail',
    );
  });
  it('atualiza o próprio usuário sem acusar conflito consigo mesmo', async () => {
    const r = repo();
    const existente = new Usuario({ ...dadosUsuario, id: 1 });
    r.buscarPorId.mockResolvedValue(existente);
    r.buscarPorMatricula.mockResolvedValue(existente);
    r.buscarPorEmail.mockResolvedValue(existente);
    const u = await new UsuarioService({ usuarioRepository: r }).atualizar(1, {
      ...dadosUsuario,
      nome: 'Outro',
    });
    expect(u.nome).toBe('Outro');
  });
  it('retorna 404 ao remover inexistente', async () => {
    const r = repo();
    r.buscarPorId.mockResolvedValue(null);
    await expect(new UsuarioService({ usuarioRepository: r }).remover(1)).rejects.toThrow(
      'não encontrado',
    );
  });
});
