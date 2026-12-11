/** Controller de Empréstimo (sem regra de negócio). */
class EmprestimoController {
  constructor({ emprestimoService }) {
    this.service = emprestimoService;
  }

  listar = async (req, res) => {
    res.status(200).json(await this.service.listar(req.validated.query));
  };

  buscarPorId = async (req, res) => {
    res.status(200).json(await this.service.buscarPorId(req.validated.params.id));
  };

  criar = async (req, res) => {
    res.status(201).json(await this.service.realizarEmprestimo(req.validated.body));
  };

  devolver = async (req, res) => {
    res.status(200).json(await this.service.devolver(req.validated.params.id));
  };
}
module.exports = EmprestimoController;
