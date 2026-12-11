const IEmprestimoRepository = require('../../domain/repositories/IEmprestimoRepository');
const Emprestimo = require('../../domain/entities/Emprestimo');
const { STATUS_EMPRESTIMO } = require('../../domain/constants');

/** Repository de Empréstimo com Prisma. */
class PrismaEmprestimoRepository extends IEmprestimoRepository {
  constructor(prisma) {
    super();
    this.prisma = prisma;
  }
  _paraEntidade(r) {
    return r && new Emprestimo(r);
  }
  async criar(e) {
    const { id: _id, ...dados } = e;
    return this._paraEntidade(await this.prisma.emprestimo.create({ data: dados }));
  }
  async listar({ status, usuarioId, livroId } = {}) {
    const where = {};
    if (status) where.status = status;
    if (usuarioId) where.usuarioId = usuarioId;
    if (livroId) where.livroId = livroId;
    const rows = await this.prisma.emprestimo.findMany({ where, orderBy: { id: 'asc' } });
    return rows.map((r) => this._paraEntidade(r));
  }
  async buscarPorId(id) {
    return this._paraEntidade(await this.prisma.emprestimo.findUnique({ where: { id } }));
  }
  async buscarEmAbertoPorUsuario(usuarioId) {
    const rows = await this.prisma.emprestimo.findMany({
      where: { usuarioId, status: { in: [STATUS_EMPRESTIMO.ATIVO, STATUS_EMPRESTIMO.ATRASADO] } },
    });
    return rows.map((r) => this._paraEntidade(r));
  }
  async atualizar(e) {
    const { id, ...dados } = e;
    return this._paraEntidade(await this.prisma.emprestimo.update({ where: { id }, data: dados }));
  }
}
module.exports = PrismaEmprestimoRepository;
