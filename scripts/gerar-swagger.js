/**
 * Gera o swagger.json (OpenAPI 3) com o swagger-autogen.
 * O autogen percorre src/app.js, segue as rotas registradas com app.use() e lê os
 * comentários `#swagger.*` de cada endpoint em src/interfaces/routes.
 * Uso: npm run swagger
 */
const fs = require('fs');
const path = require('path');
const swaggerAutogen = require('swagger-autogen')({ openapi: '3.0.0', language: 'pt-BR' });
const definicoes = require('../src/docs/swaggerDefinicoes');

// Caminhos relativos a este script (o swagger-autogen resolve a partir do arquivo em execução).
const saida = '../swagger.json';
const endpoints = ['../src/app.js'];

/** Ajustes finos no arquivo gerado: rota "/livros/" vira "/livros" e $ref fica sem campos extras. */
function normalizar(doc) {
  const paths = {};
  for (const [rota, operacoes] of Object.entries(doc.paths)) {
    const rotaLimpa = rota.length > 1 ? rota.replace(/\/$/, '') : rota;
    for (const operacao of Object.values(operacoes)) {
      for (const resposta of Object.values(operacao.responses || {})) {
        if (resposta.$ref) delete resposta.description;
      }
      if (operacao.description === '') delete operacao.description;
    }
    paths[rotaLimpa] = { ...paths[rotaLimpa], ...operacoes };
  }
  return { ...doc, paths };
}

swaggerAutogen(saida, endpoints, definicoes).then((resultado) => {
  if (!resultado || !resultado.success) {
    console.error('Falha ao gerar o swagger.json');
    process.exit(1);
  }
  const arquivo = path.join(__dirname, '..', 'swagger.json');
  const doc = normalizar(JSON.parse(fs.readFileSync(arquivo, 'utf8')));
  fs.writeFileSync(arquivo, `${JSON.stringify(doc, null, 2)}\n`);

  const operacoes = Object.entries(doc.paths).flatMap(([rota, ops]) =>
    Object.keys(ops).map((metodo) => `${metodo.toUpperCase().padEnd(6)} ${rota}`),
  );
  console.log(`swagger.json gerado com ${operacoes.length} operações:`);
  operacoes.forEach((op) => console.log(`  ${op}`));
});
