const { STATUS_EMPRESTIMO } = require('../constants');
const { BusinessRuleError } = require('../errors/AppError');

/** Entidade Emprestimo: concentra o fluxo de status (ativo -> atrasado -> devolvido). */
class Emprestimo {
  constructor({
    id = null,
    livroId,
    usuarioId,
    dataEmprestimo,
    dataPrevistaDevolucao,
    dataDevolucao = null,
    status = STATUS_EMPRESTIMO.ATIVO,
  }) {
    this.id = id;
    this.livroId = livroId;
    this.usuarioId = usuarioId;
    this.dataEmprestimo = dataEmprestimo;
    this.dataPrevistaDevolucao = dataPrevistaDevolucao;
    this.dataDevolucao = dataDevolucao;
    this.status = status;
  }

  estaEmAberto() {
    return this.status !== STATUS_EMPRESTIMO.DEVOLVIDO;
  }

  estaAtrasado(agora) {
    return this.estaEmAberto() && agora.getTime() > this.dataPrevistaDevolucao.getTime();
  }

  /** Atualiza o status para "atrasado" quando o prazo venceu. Retorna true se mudou. */
  atualizarStatus(agora) {
    if (this.status === STATUS_EMPRESTIMO.ATIVO && this.estaAtrasado(agora)) {
      this.status = STATUS_EMPRESTIMO.ATRASADO;
      return true;
    }
    return false;
  }

  devolver(agora) {
    if (!this.estaEmAberto()) {
      throw new BusinessRuleError('Este empréstimo já foi devolvido');
    }
    this.dataDevolucao = agora;
    this.status = STATUS_EMPRESTIMO.DEVOLVIDO;
  }
}
module.exports = Emprestimo;
