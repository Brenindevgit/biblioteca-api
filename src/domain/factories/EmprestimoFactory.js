const Emprestimo = require('../entities/Emprestimo');

/**
 * PADRÃO GoF: FACTORY METHOD (Creator).
 * `criar` é o método-molde; as subclasses decidem, via `criarPrazoStrategy`,
 * qual Strategy de prazo o empréstimo utilizará.
 */
class EmprestimoFactory {
  criar({ livroId, usuarioId, dataEmprestimo }) {
    const strategy = this.criarPrazoStrategy(); // <- Factory Method
    return new Emprestimo({
      livroId,
      usuarioId,
      dataEmprestimo,
      dataPrevistaDevolucao: strategy.calcularDataDevolucao(dataEmprestimo),
    });
  }

  criarPrazoStrategy() {
    throw new Error('Método criarPrazoStrategy não implementado');
  }
}
module.exports = EmprestimoFactory;
