/** Repositórios em memória usados nos testes de rota (substituem o Prisma). */
class Base {
  constructor() {
    this.itens = new Map();
    this.seq = 1;
  }
  async criar(e) {
    e.id = this.seq++;
    this.itens.set(e.id, e);
    return e;
  }
  async buscarPorId(id) {
    return this.itens.get(id) || null;
  }
  async atualizar(e) {
    this.itens.set(e.id, e);
    return e;
  }
  async remover(id) {
    this.itens.delete(id);
  }
  _todos() {
    return [...this.itens.values()];
  }
}
class InMemoryLivroRepository extends Base {
  async listar({ categoria, titulo } = {}) {
    return this._todos().filter(
      (l) => (!categoria || l.categoria === categoria) && (!titulo || l.titulo.includes(titulo)),
    );
  }
  async buscarPorIsbn(isbn) {
    return this._todos().find((l) => l.isbn === isbn) || null;
  }
}
class InMemoryUsuarioRepository extends Base {
  async listar({ tipo } = {}) {
    return this._todos().filter((u) => !tipo || u.tipo === tipo);
  }
  async buscarPorMatricula(m) {
    return this._todos().find((u) => u.matricula === m) || null;
  }
  async buscarPorEmail(e) {
    return this._todos().find((u) => u.email === e) || null;
  }
}
class InMemoryEmprestimoRepository extends Base {
  async listar({ status, usuarioId, livroId } = {}) {
    return this._todos().filter(
      (e) =>
        (!status || e.status === status) &&
        (!usuarioId || e.usuarioId === usuarioId) &&
        (!livroId || e.livroId === livroId),
    );
  }
  async buscarEmAbertoPorUsuario(usuarioId) {
    return this._todos().filter((e) => e.usuarioId === usuarioId && e.status !== 'devolvido');
  }
}
module.exports = {
  InMemoryLivroRepository,
  InMemoryUsuarioRepository,
  InMemoryEmprestimoRepository,
};
