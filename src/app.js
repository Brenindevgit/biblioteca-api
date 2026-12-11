const express = require('express');
const livroRoutes = require('./interfaces/routes/livroRoutes');
const usuarioRoutes = require('./interfaces/routes/usuarioRoutes');
const emprestimoRoutes = require('./interfaces/routes/emprestimoRoutes');
const { notFoundHandler, errorHandler } = require('./interfaces/middlewares/errorHandler');

function createApp({ livroController, usuarioController, emprestimoController }) {
  const app = express();
  app.use(express.json());

  app.use('/livros', livroRoutes(livroController));
  app.use('/usuarios', usuarioRoutes(usuarioController));
  app.use('/emprestimos', emprestimoRoutes(emprestimoController));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
module.exports = createApp;
