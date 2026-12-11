// Dados de exemplo. Pode ser executado mais de uma vez (upsert): npm run db:seed
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const livros = [
  {
    titulo: 'Dom Casmurro',
    autor: 'Machado de Assis',
    isbn: '9788535911664',
    categoria: 'Romance',
    quantidadeDisponivel: 3,
  },
  {
    titulo: 'Clean Code',
    autor: 'Robert C. Martin',
    isbn: '9780132350884',
    categoria: 'Tecnologia',
    quantidadeDisponivel: 2,
  },
];

const usuarios = [
  { nome: 'Maria Silva', matricula: '2024001', email: 'maria@escola.com', tipo: 'aluno' },
  { nome: 'João Souza', matricula: 'P001', email: 'joao@escola.com', tipo: 'professor' },
];

async function main() {
  for (const livro of livros) {
    await prisma.livro.upsert({ where: { isbn: livro.isbn }, update: {}, create: livro });
  }
  for (const usuario of usuarios) {
    await prisma.usuario.upsert({
      where: { matricula: usuario.matricula },
      update: {},
      create: usuario,
    });
  }
  console.log(`Seed concluído: ${livros.length} livros e ${usuarios.length} usuários.`);
}

main()
  .catch((erro) => {
    console.error(erro);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
