const { PrazoStrategy, somarDias } = require('./PrazoStrategy');
const { PRAZO_ALUNO_DIAS } = require('../constants');

/** Strategy concreta: alunos têm 7 dias. */
class PrazoAlunoStrategy extends PrazoStrategy {
  calcularDataDevolucao(dataEmprestimo) {
    return somarDias(dataEmprestimo, PRAZO_ALUNO_DIAS);
  }
}
module.exports = PrazoAlunoStrategy;
