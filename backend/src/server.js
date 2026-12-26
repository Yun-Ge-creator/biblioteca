/**
 * Ponto de entrada do servidor HTTP da Biblioteca (Express na porta 3001).
 * Configura CORS para o frontend local, parsing de JSON, serviço estático
 * de uploads em `/uploads` e registra todas as rotas REST em `/api`.
 */
import express from 'express';
import cors from 'cors';
import { UPLOADS_DIR } from './db.js';
import projectsRouter from './routes/projects.js';
import entriesRouter from './routes/entries.js';
import screenshotsRouter from './routes/screenshots.js';
import promptsRouter from './routes/prompts.js';

const PORT = Number(process.env.PORT) || 3001;
const app = express();

app.use(
  cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173']
  })
);
app.use(express.json({ limit: '2mb' }));

// Serve os arquivos de imagem armazenados localmente em `data/uploads/`.
app.use('/uploads', express.static(UPLOADS_DIR));

// Verificação simples de saúde da API.
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'biblioteca-backend' });
});

// Rotas principais da aplicação.
app.use('/api/projects', projectsRouter);
app.use('/api', entriesRouter);
app.use('/api', screenshotsRouter);
app.use('/api', promptsRouter);

// Tratamento centralizado de erros inesperados.
app.use((err, _req, res, _next) => {
  console.error('Erro interno no servidor:', err);
  res.status(err.statusCode || 500).json({
    error: err.message || 'Erro interno no servidor.'
  });
});

app.listen(PORT, () => {
  console.log(`Biblioteca API rodando em http://localhost:${PORT}`);
});
