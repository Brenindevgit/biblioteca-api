/**
 * PADRÃO GoF: STRATEGY (interface).
 * Define a família de algoritmos de cálculo do prazo de devolução.
 */
class PrazoStrategy {
  // eslint-disable-next-line no-unused-vars
  calcularDataDevolucao(dataEmprestimo) {
    throw new Error('Método calcularDataDevolucao não implementado');
  }
}

const MS_POR_DIA = 24 * 60 * 60 * 1000;
function somarDias(data, dias) {
  return new Date(data.getTime() + dias * MS_POR_DIA);
}
module.exports = { PrazoStrategy, somarDias };
