const Livro = require('../../domain/entities/Livro');
const { NotFoundError, ConflictError } = require('../../domain/errors/AppError');

/** Casos de uso de Livro (CRUD). Depende apenas da abstração ILivroRepository (DIP). */
class LivroService {
  constructor({ livroRepository }) {
    this.livroRepository = livroRepository;
  }

  async criar(dados) {
    const livro = new Livro(dados);
    if (await this.livroRepository.buscarPorIsbn(livro.isbn)) {
      throw new ConflictError('Já existe um livro com este ISBN');
    }
    return this.livroRepository.criar(livro);
  }

  listar(filtros = {}) {
    return this.livroRepository.listar(filtros);
  }

  async buscarPorId(id) {
    const livro = await this.livroRepository.buscarPorId(id);
    if (!livro) throw new NotFoundError('Livro não encontrado');
    return livro;
  }

  async atualizar(id, dados) {
    await this.buscarPorId(id);
    const livro = new Livro({ ...dados, id });
    const existente = await this.livroRepository.buscarPorIsbn(livro.isbn);
    if (existente && existente.id !== id)
      throw new ConflictError('Já existe um livro com este ISBN');
    return this.livroRepository.atualizar(livro);
  }

  async remover(id) {
    await this.buscarPorId(id);
    await this.livroRepository.remover(id);
  }
}
module.exports = LivroService;
