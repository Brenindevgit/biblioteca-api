const { NotFoundError, BusinessRuleError } = require('../../domain/errors/AppError');
const { MAX_EMPRESTIMOS_SIMULTANEOS, STATUS_EMPRESTIMO } = require('../../domain/constants');

/**
 * Casos de uso de Empréstimo — concentra as regras de negócio:
 *  1. máximo de 3 empréstimos simultâneos por usuário;
 *  2. prazo depende do tipo de usuário (Factory Method + Strategy);
 *  3. usuário com devolução atrasada fica bloqueado;
 *  4. ao devolver, o estoque do livro é atualizado.
 * Todas as dependências são injetadas (DIP) — inclusive o relógio, para facilitar testes.
 */
class EmprestimoService {
  constructor({
    emprestimoRepository,
    livroRepository,
    usuarioRepository,
    factoryRegistry,
    clock = () => new Date(),
  }) {
    this.emprestimoRepository = emprestimoRepository;
    this.livroRepository = livroRepository;
    this.usuarioRepository = usuarioRepository;
    this.factoryRegistry = factoryRegistry;
    this.clock = clock;
  }

  async realizarEmprestimo({ livroId, usuarioId }) {
    const agora = this.clock();
    const usuario = await this.usuarioRepository.buscarPorId(usuarioId);
    if (!usuario) throw new NotFoundError('Usuário não encontrado');
    const livro = await this.livroRepository.buscarPorId(livroId);
    if (!livro) throw new NotFoundError('Livro não encontrado');

    const emAberto = await this.emprestimoRepository.buscarEmAbertoPorUsuario(usuarioId);
    await this._sincronizarAtrasos(emAberto, agora);

    if (emAberto.some((e) => e.estaAtrasado(agora))) {
      throw new BusinessRuleError(
        'Usuário possui devoluções atrasadas e está bloqueado para novos empréstimos',
      );
    }
    if (emAberto.length >= MAX_EMPRESTIMOS_SIMULTANEOS) {
      throw new BusinessRuleError(
        `Limite de ${MAX_EMPRESTIMOS_SIMULTANEOS} empréstimos simultâneos atingido`,
      );
    }

    livro.emprestarExemplar(); // lança erro se não houver exemplares
    const fabrica = this.factoryRegistry.obter(usuario.tipo);
    const emprestimo = fabrica.criar({ livroId, usuarioId, dataEmprestimo: agora });

    const criado = await this.emprestimoRepository.criar(emprestimo);
    await this.livroRepository.atualizar(livro);
    return criado;
  }

  async devolver(id) {
    const emprestimo = await this.buscarPorId(id);
    const livro = await this.livroRepository.buscarPorId(emprestimo.livroId);
    emprestimo.devolver(this.clock()); // lança erro se já devolvido
    livro.devolverExemplar();
    const atualizado = await this.emprestimoRepository.atualizar(emprestimo);
    await this.livroRepository.atualizar(livro);
    return atualizado;
  }

  /**
   * O status "atrasado" depende da data atual, então um empréstimo vencido pode ainda estar
   * gravado como "ativo". Por isso os filtros "ativo"/"atrasado" só são aplicados DEPOIS de
   * sincronizar os atrasos; "devolvido" é definitivo e pode ser filtrado direto no repositório.
   */
  async listar({ status, ...outrosFiltros } = {}) {
    const statusDependeDaData = status && status !== STATUS_EMPRESTIMO.DEVOLVIDO;
    const consulta = statusDependeDaData ? outrosFiltros : { ...outrosFiltros, status };
    const emprestimos = await this.emprestimoRepository.listar(consulta);
    await this._sincronizarAtrasos(emprestimos, this.clock());
    return statusDependeDaData ? emprestimos.filter((e) => e.status === status) : emprestimos;
  }

  async buscarPorId(id) {
    const emprestimo = await this.emprestimoRepository.buscarPorId(id);
    if (!emprestimo) throw new NotFoundError('Empréstimo não encontrado');
    await this._sincronizarAtrasos([emprestimo], this.clock());
    return emprestimo;
  }

  /** Persiste a mudança de status ativo -> atrasado nos empréstimos vencidos. */
  async _sincronizarAtrasos(emprestimos, agora) {
    for (const e of emprestimos) {
      if (e.atualizarStatus(agora)) await this.emprestimoRepository.atualizar(e);
    }
  }
}
module.exports = EmprestimoService;
