const { PrismaClient } = require('@prisma/client');

/**
 * PADRÃO GoF: SINGLETON.
 * Garante uma única instância (e pool de conexões) do PrismaClient na aplicação.
 */
class PrismaSingleton {
  static #instance = null;
  static getInstance() {
    if (!PrismaSingleton.#instance) PrismaSingleton.#instance = new PrismaClient();
    return PrismaSingleton.#instance;
  }
}
module.exports = PrismaSingleton;
