const EmprestimoFactory = require('./EmprestimoFactory');
const PrazoAlunoStrategy = require('../strategies/PrazoAlunoStrategy');

/** ConcreteCreator: empréstimos de alunos. */
class EmprestimoAlunoFactory extends EmprestimoFactory {
  criarPrazoStrategy() {
    return new PrazoAlunoStrategy();
  }
}
module.exports = EmprestimoAlunoFactory;
