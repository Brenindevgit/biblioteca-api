/** Contrato (abstração) do repositório de Empréstimo. */
class IEmprestimoRepository {
  async criar(_emprestimo) {
    throw new Error('não implementado');
  }
  async listar(_filtros) {
    throw new Error('não implementado');
  }
  async buscarPorId(_id) {
    throw new Error('não implementado');
  }
  /** Empréstimos com status ativo ou atrasado de um usuário. */
  async buscarEmAbertoPorUsuario(_usuarioId) {
    throw new Error('não implementado');
  }
  async atualizar(_emprestimo) {
    throw new Error('não implementado');
  }
}
module.exports = IEmprestimoRepository;
