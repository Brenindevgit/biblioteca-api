const { PrazoStrategy, somarDias } = require('./PrazoStrategy');
const { PRAZO_PROFESSOR_DIAS } = require('../constants');

/** Strategy concreta: professores têm 14 dias. */
class PrazoProfessorStrategy extends PrazoStrategy {
  calcularDataDevolucao(dataEmprestimo) {
    return somarDias(dataEmprestimo, PRAZO_PROFESSOR_DIAS);
  }
}
module.exports = PrazoProfessorStrategy;
