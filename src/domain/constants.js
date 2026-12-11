const TIPOS_USUARIO = Object.freeze({ ALUNO: 'aluno', PROFESSOR: 'professor' });
const STATUS_EMPRESTIMO = Object.freeze({
  ATIVO: 'ativo',
  DEVOLVIDO: 'devolvido',
  ATRASADO: 'atrasado',
});
const MAX_EMPRESTIMOS_SIMULTANEOS = 3;
const PRAZO_ALUNO_DIAS = 7;
const PRAZO_PROFESSOR_DIAS = 14;
module.exports = {
  TIPOS_USUARIO,
  STATUS_EMPRESTIMO,
  MAX_EMPRESTIMOS_SIMULTANEOS,
  PRAZO_ALUNO_DIAS,
  PRAZO_PROFESSOR_DIAS,
};
