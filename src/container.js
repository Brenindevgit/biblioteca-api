const LivroService = require('./application/services/LivroService');
const UsuarioService = require('./application/services/UsuarioService');
const EmprestimoService = require('./application/services/EmprestimoService');
const EmprestimoFactoryRegistry = require('./domain/factories/EmprestimoFactoryRegistry');
const LivroController = require('./interfaces/controllers/LivroController');
const UsuarioController = require('./interfaces/controllers/UsuarioController');
const EmprestimoController = require('./interfaces/controllers/EmprestimoController');

/**
 * Composition Root: único lugar que instancia e conecta as dependências (Injeção de Dependências).
 * Recebe os repositórios prontos, então funciona com Prisma (produção) ou em memória (testes).
 */
function montarContainer({ livroRepository, usuarioRepository, emprestimoRepository, clock }) {
  const livroService = new LivroService({ livroRepository });
  const usuarioService = new UsuarioService({ usuarioRepository });
  const emprestimoService = new EmprestimoService({
    emprestimoRepository,
    livroRepository,
    usuarioRepository,
    factoryRegistry: new EmprestimoFactoryRegistry(),
    clock,
  });
  return {
    livroController: new LivroController({ livroService }),
    usuarioController: new UsuarioController({ usuarioService }),
    emprestimoController: new EmprestimoController({ emprestimoService }),
  };
}
module.exports = { montarContainer };
