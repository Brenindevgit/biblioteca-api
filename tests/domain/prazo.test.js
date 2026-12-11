const PrazoAlunoStrategy = require('../../src/domain/strategies/PrazoAlunoStrategy');
const PrazoProfessorStrategy = require('../../src/domain/strategies/PrazoProfessorStrategy');
const EmprestimoFactoryRegistry = require('../../src/domain/factories/EmprestimoFactoryRegistry');

const inicio = new Date('2026-01-01T00:00:00Z');

describe('Strategy de prazo', () => {
  it('aluno tem 7 dias', () => {
    expect(new PrazoAlunoStrategy().calcularDataDevolucao(inicio).toISOString()).toBe(
      '2026-01-08T00:00:00.000Z',
    );
  });
  it('professor tem 14 dias', () => {
    expect(new PrazoProfessorStrategy().calcularDataDevolucao(inicio).toISOString()).toBe(
      '2026-01-15T00:00:00.000Z',
    );
  });
});

describe('Factory Method de empréstimo', () => {
  const registry = new EmprestimoFactoryRegistry();
  it('cria empréstimo de aluno com prazo menor que o de professor', () => {
    const a = registry.obter('aluno').criar({ livroId: 1, usuarioId: 1, dataEmprestimo: inicio });
    const p = registry
      .obter('professor')
      .criar({ livroId: 1, usuarioId: 2, dataEmprestimo: inicio });
    expect(a.status).toBe('ativo');
    expect(p.dataPrevistaDevolucao.getTime()).toBeGreaterThan(a.dataPrevistaDevolucao.getTime());
  });
  it('falha para tipo desconhecido', () => {
    expect(() => registry.obter('visitante')).toThrow('Tipo de usuário');
  });
});
