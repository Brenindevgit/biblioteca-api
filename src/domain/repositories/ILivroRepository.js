/** Contrato (abstração) do repositório de Livro — Dependency Inversion Principle. */
class ILivroRepository {
  async criar(_livro) {
    throw new Error('não implementado');
  }
  async listar(_filtros) {
    throw new Error('não implementado');
  }
  async buscarPorId(_id) {
    throw new Error('não implementado');
  }
  async buscarPorIsbn(_isbn) {
    throw new Error('não implementado');
  }
  async atualizar(_livro) {
    throw new Error('não implementado');
  }
  async remover(_id) {
    throw new Error('não implementado');
  }
}
module.exports = ILivroRepository;
