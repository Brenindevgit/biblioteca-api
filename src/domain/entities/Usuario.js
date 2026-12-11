const { ValidationError } = require('../errors/AppError');
const { TIPOS_USUARIO } = require('../constants');

class Usuario {
  constructor({ id = null, nome, matricula, email, tipo }) {
    const erros = [];
    if (!nome || !String(nome).trim()) erros.push('nome é obrigatório');
    if (!matricula || !String(matricula).trim()) erros.push('matricula é obrigatória');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email ?? ''))) erros.push('email inválido');
    if (!Object.values(TIPOS_USUARIO).includes(tipo))
      erros.push('tipo deve ser aluno ou professor');
    if (erros.length) throw new ValidationError('Usuário inválido', erros);

    this.id = id;
    this.nome = String(nome).trim();
    this.matricula = String(matricula).trim();
    this.email = String(email).trim().toLowerCase();
    this.tipo = tipo;
  }
}
module.exports = Usuario;
