const Livro = require('../../src/domain/entities/Livro');
const Usuario = require('../../src/domain/entities/Usuario');
const Emprestimo = require('../../src/domain/entities/Emprestimo');

const livroValido = {
  titulo: 'Dom Casmurro',
  autor: 'Machado de Assis',
  isbn: '978-85-359-1166-4',
  categoria: 'Romance',
  quantidadeDisponivel: 1,
};

describe('Livro', () => {
  it('normaliza o ISBN removendo hífens', () => {
    expect(new Livro(livroValido).isbn).toBe('9788535911664');
  });
  it('rejeita dados inválidos', () => {
    expect(() => new Livro({ ...livroValido, titulo: '', quantidadeDisponivel: -1 })).toThrow(
      'Livro inválido',
    );
  });
  it('decrementa e incrementa o estoque', () => {
    const l = new Livro(livroValido);
    l.emprestarExemplar();
    expect(l.quantidadeDisponivel).toBe(0);
    l.devolverExemplar();
    expect(l.quantidadeDisponivel).toBe(1);
  });
  it('não empresta sem exemplares', () => {
    const l = new Livro({ ...livroValido, quantidadeDisponivel: 0 });
    expect(() => l.emprestarExemplar()).toThrow('exemplares');
  });
});

describe('Usuario', () => {
  it('cria usuário válido e normaliza e-mail', () => {
    const u = new Usuario({ nome: 'Ana', matricula: '1', email: 'ANA@x.com', tipo: 'aluno' });
    expect(u.email).toBe('ana@x.com');
  });
  it('rejeita e-mail e tipo inválidos', () => {
    expect(
      () => new Usuario({ nome: 'Ana', matricula: '1', email: 'x', tipo: 'visitante' }),
    ).toThrow('Usuário inválido');
  });
});

describe('Emprestimo', () => {
  const base = {
    livroId: 1,
    usuarioId: 1,
    dataEmprestimo: new Date('2026-01-01T00:00:00Z'),
    dataPrevistaDevolucao: new Date('2026-01-08T00:00:00Z'),
  };
  it('muda para atrasado após o prazo', () => {
    const e = new Emprestimo(base);
    expect(e.atualizarStatus(new Date('2026-01-05T00:00:00Z'))).toBe(false);
    expect(e.atualizarStatus(new Date('2026-01-09T00:00:00Z'))).toBe(true);
    expect(e.status).toBe('atrasado');
  });
  it('devolve apenas uma vez', () => {
    const e = new Emprestimo(base);
    e.devolver(new Date('2026-01-03T00:00:00Z'));
    expect(e.status).toBe('devolvido');
    expect(() => e.devolver(new Date())).toThrow('já foi devolvido');
  });
});
