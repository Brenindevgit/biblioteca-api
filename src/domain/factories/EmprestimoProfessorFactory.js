const EmprestimoFactory = require('./EmprestimoFactory');
const PrazoProfessorStrategy = require('../strategies/PrazoProfessorStrategy');

/** ConcreteCreator: empréstimos de professores. */
class EmprestimoProfessorFactory extends EmprestimoFactory {
  criarPrazoStrategy() {
    return new PrazoProfessorStrategy();
  }
}
module.exports = EmprestimoProfessorFactory;
