const ILivroRepository = require('../../domain/repositories/ILivroRepository');
const Livro = require('../../domain/entities/Livro');

/** PADRÃO GRASP/DDD: Repository (implementação com Prisma). Converte registros <-> entidades. */
class PrismaLivroRepository extends ILivroRepository {
  constructor(prisma) {
    super();
    this.prisma = prisma;
  }
  _paraEntidade(r) {
    return r && new Livro(r);
  }
  async criar(l) {
    const { id: _id, ...dados } = l;
    return this._paraEntidade(await this.prisma.livro.create({ data: dados }));
  }
  async listar({ categoria, titulo } = {}) {
    const where = {};
    if (categoria) where.categoria = categoria;
    if (titulo) where.titulo = { contains: titulo };
    const rows = await this.prisma.livro.findMany({ where, orderBy: { id: 'asc' } });
    return rows.map((r) => this._paraEntidade(r));
  }
  async buscarPorId(id) {
    return this._paraEntidade(await this.prisma.livro.findUnique({ where: { id } }));
  }
  async buscarPorIsbn(isbn) {
    return this._paraEntidade(await this.prisma.livro.findUnique({ where: { isbn } }));
  }
  async atualizar(l) {
    const { id, ...dados } = l;
    return this._paraEntidade(await this.prisma.livro.update({ where: { id }, data: dados }));
  }
  async remover(id) {
    await this.prisma.livro.delete({ where: { id } });
  }
}
module.exports = PrismaLivroRepository;
