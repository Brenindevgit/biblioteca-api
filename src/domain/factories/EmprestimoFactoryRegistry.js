const EmprestimoAlunoFactory = require('./EmprestimoAlunoFactory');
const EmprestimoProfessorFactory = require('./EmprestimoProfessorFactory');
const { TIPOS_USUARIO } = require('../constants');
const { BusinessRuleError } = require('../errors/AppError');

/**
 * Seleciona a fábrica pelo tipo de usuário. Para suportar um novo tipo (Open/Closed),
 * basta registrar uma nova fábrica no mapa, sem alterar o EmprestimoService.
 */
class EmprestimoFactoryRegistry {
  constructor(
    fabricas = {
      [TIPOS_USUARIO.ALUNO]: new EmprestimoAlunoFactory(),
      [TIPOS_USUARIO.PROFESSOR]: new EmprestimoProfessorFactory(),
    },
  ) {
    this.fabricas = fabricas;
  }

  obter(tipoUsuario) {
    const fabrica = this.fabricas[tipoUsuario];
    if (!fabrica)
      throw new BusinessRuleError(`Tipo de usuário sem regra de empréstimo: ${tipoUsuario}`);
    return fabrica;
  }
}
module.exports = EmprestimoFactoryRegistry;
