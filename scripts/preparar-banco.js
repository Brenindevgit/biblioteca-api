/**
 * Executado automaticamente antes do `npm start` (script "prestart").
 * Permite clonar e rodar com `npm install && npm start`:
 *  1. cria o .env a partir do .env.example, se ainda não existir;
 *  2. sincroniza o schema do Prisma com o banco SQLite local (prisma db push).
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const raiz = path.join(__dirname, '..');
const env = path.join(raiz, '.env');
const exemplo = path.join(raiz, '.env.example');

if (!fs.existsSync(env) && fs.existsSync(exemplo)) {
  fs.copyFileSync(exemplo, env);
  console.log('.env criado a partir do .env.example');
}

execSync('npx prisma db push --skip-generate', { cwd: raiz, stdio: 'inherit' });
