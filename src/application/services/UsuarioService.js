const Usuario = require('../../domain/entities/Usuario');
const { NotFoundError, ConflictError } = require('../../domain/errors/AppError');

/** Casos de uso de Usuário (CRUD). */
class UsuarioService {
  constructor({ usuarioRepository }) {
    this.usuarioRepository = usuarioRepository;
  }

  async _validarUnicidade(usuario, idIgnorado = null) {
    const porMatricula = await this.usuarioRepository.buscarPorMatricula(usuario.matricula);
    if (porMatricula && porMatricula.id !== idIgnorado) {
      throw new ConflictError('Já existe um usuário com esta matrícula');
    }
    const porEmail = await this.usuarioRepository.buscarPorEmail(usuario.email);
    if (porEmail && porEmail.id !== idIgnorado) {
      throw new ConflictError('Já existe um usuário com este e-mail');
    }
  }

  async criar(dados) {
    const usuario = new Usuario(dados);
    await this._validarUnicidade(usuario);
    return this.usuarioRepository.criar(usuario);
  }

  listar(filtros = {}) {
    return this.usuarioRepository.listar(filtros);
  }

  async buscarPorId(id) {
    const usuario = await this.usuarioRepository.buscarPorId(id);
    if (!usuario) throw new NotFoundError('Usuário não encontrado');
    return usuario;
  }

  async atualizar(id, dados) {
    await this.buscarPorId(id);
    const usuario = new Usuario({ ...dados, id });
    await this._validarUnicidade(usuario, id);
    return this.usuarioRepository.atualizar(usuario);
  }

  async remover(id) {
    await this.buscarPorId(id);
    await this.usuarioRepository.remover(id);
  }
}
module.exports = UsuarioService;
