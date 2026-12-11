const IUsuarioRepository = require('../../domain/repositories/IUsuarioRepository');
const Usuario = require('../../domain/entities/Usuario');

/** Repository de Usuário com Prisma. */
class PrismaUsuarioRepository extends IUsuarioRepository {
  constructor(prisma) {
    super();
    this.prisma = prisma;
  }
  _paraEntidade(r) {
    return r && new Usuario(r);
  }
  async criar(u) {
    const { id: _id, ...dados } = u;
    return this._paraEntidade(await this.prisma.usuario.create({ data: dados }));
  }
  async listar({ tipo } = {}) {
    const rows = await this.prisma.usuario.findMany({
      where: tipo ? { tipo } : {},
      orderBy: { id: 'asc' },
    });
    return rows.map((r) => this._paraEntidade(r));
  }
  async buscarPorId(id) {
    return this._paraEntidade(await this.prisma.usuario.findUnique({ where: { id } }));
  }
  async buscarPorMatricula(matricula) {
    return this._paraEntidade(await this.prisma.usuario.findUnique({ where: { matricula } }));
  }
  async buscarPorEmail(email) {
    return this._paraEntidade(await this.prisma.usuario.findUnique({ where: { email } }));
  }
  async atualizar(u) {
    const { id, ...dados } = u;
    return this._paraEntidade(await this.prisma.usuario.update({ where: { id }, data: dados }));
  }
  async remover(id) {
    await this.prisma.usuario.delete({ where: { id } });
  }
}
module.exports = PrismaUsuarioRepository;
