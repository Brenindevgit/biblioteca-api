require('dotenv').config();
const createApp = require('./app');
const { montarContainer } = require('./container');
const PrismaSingleton = require('./infrastructure/database/prismaClient');
const PrismaLivroRepository = require('./infrastructure/repositories/PrismaLivroRepository');
const PrismaUsuarioRepository = require('./infrastructure/repositories/PrismaUsuarioRepository');
const PrismaEmprestimoRepository = require('./infrastructure/repositories/PrismaEmprestimoRepository');

const prisma = PrismaSingleton.getInstance();
const container = montarContainer({
  livroRepository: new PrismaLivroRepository(prisma),
  usuarioRepository: new PrismaUsuarioRepository(prisma),
  emprestimoRepository: new PrismaEmprestimoRepository(prisma),
});

const port = process.env.PORT || 3000;
createApp(container).listen(port, () => {
  console.log(`API rodando em http://localhost:${port}`);
  console.log(`Swagger em http://localhost:${port}/api-docs`);
});
