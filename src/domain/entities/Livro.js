const { ValidationError, BusinessRuleError } = require('../errors/AppError');

/** Entidade de domínio Livro (independente de framework/ORM). */
class Livro {
  constructor({ id = null, titulo, autor, isbn, categoria, quantidadeDisponivel }) {
    const erros = [];
    if (!titulo || !String(titulo).trim()) erros.push('titulo é obrigatório');
    if (!autor || !String(autor).trim()) erros.push('autor é obrigatório');
    if (!categoria || !String(categoria).trim()) erros.push('categoria é obrigatória');
    const isbnNormalizado = String(isbn ?? '').replace(/[-\s]/g, '');
    if (!/^(\d{9}[\dXx]|\d{13})$/.test(isbnNormalizado))
      erros.push('isbn inválido (10 ou 13 dígitos)');
    if (!Number.isInteger(quantidadeDisponivel) || quantidadeDisponivel < 0) {
      erros.push('quantidadeDisponivel deve ser um inteiro >= 0');
    }
    if (erros.length) throw new ValidationError('Livro inválido', erros);

    this.id = id;
    this.titulo = String(titulo).trim();
    this.autor = String(autor).trim();
    this.isbn = isbnNormalizado.toUpperCase();
    this.categoria = String(categoria).trim();
    this.quantidadeDisponivel = quantidadeDisponivel;
  }

  temExemplarDisponivel() {
    return this.quantidadeDisponivel > 0;
  }

  /** GRASP Information Expert: o livro sabe controlar o próprio estoque. */
  emprestarExemplar() {
    if (!this.temExemplarDisponivel()) {
      throw new BusinessRuleError('Não há exemplares disponíveis deste livro');
    }
    this.quantidadeDisponivel -= 1;
  }

  devolverExemplar() {
    this.quantidadeDisponivel += 1;
  }
}
module.exports = Livro;
