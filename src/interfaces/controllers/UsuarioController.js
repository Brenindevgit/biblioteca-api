/** Controller de Usuario: apenas traduz HTTP <-> chamadas ao service (sem regra de negócio). */
class UsuarioController {
  constructor({ usuarioService }) {
    this.service = usuarioService;
  }

  listar = async (req, res) => {
    res.status(200).json(await this.service.listar(req.validated.query));
  };

  buscarPorId = async (req, res) => {
    res.status(200).json(await this.service.buscarPorId(req.validated.params.id));
  };

  criar = async (req, res) => {
    res.status(201).json(await this.service.criar(req.validated.body));
  };

  atualizar = async (req, res) => {
    res.status(200).json(await this.service.atualizar(req.validated.params.id, req.validated.body));
  };

  remover = async (req, res) => {
    await this.service.remover(req.validated.params.id);
    res.status(204).send();
  };
}
module.exports = UsuarioController;
