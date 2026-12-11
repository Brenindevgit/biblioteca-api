/** Contrato (abstração) do repositório de Usuário. */
class IUsuarioRepository {
  async criar(_usuario) {
    throw new Error('não implementado');
  }
  async listar(_filtros) {
    throw new Error('não implementado');
  }
  async buscarPorId(_id) {
    throw new Error('não implementado');
  }
  async buscarPorMatricula(_matricula) {
    throw new Error('não implementado');
  }
  async buscarPorEmail(_email) {
    throw new Error('não implementado');
  }
  async atualizar(_usuario) {
    throw new Error('não implementado');
  }
  async remover(_id) {
    throw new Error('não implementado');
  }
}
module.exports = IUsuarioRepository;
