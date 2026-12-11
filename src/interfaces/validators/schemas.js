const { z } = require('zod');

const idParams = z.object({ id: z.coerce.number().int().positive() });

const livroBody = z.object({
  titulo: z.string().trim().min(1),
  autor: z.string().trim().min(1),
  isbn: z.string().trim().min(10),
  categoria: z.string().trim().min(1),
  quantidadeDisponivel: z.number().int().min(0),
});
const livroQuery = z.object({
  categoria: z.string().optional(),
  titulo: z.string().optional(),
});

const usuarioBody = z.object({
  nome: z.string().trim().min(1),
  matricula: z.string().trim().min(1),
  email: z.string().trim().email(),
  tipo: z.enum(['aluno', 'professor']),
});
const usuarioQuery = z.object({ tipo: z.enum(['aluno', 'professor']).optional() });

const emprestimoBody = z.object({
  livroId: z.number().int().positive(),
  usuarioId: z.number().int().positive(),
});
const emprestimoQuery = z.object({
  status: z.enum(['ativo', 'devolvido', 'atrasado']).optional(),
  usuarioId: z.coerce.number().int().positive().optional(),
  livroId: z.coerce.number().int().positive().optional(),
});

module.exports = {
  idParams,
  livroBody,
  livroQuery,
  usuarioBody,
  usuarioQuery,
  emprestimoBody,
  emprestimoQuery,
};
