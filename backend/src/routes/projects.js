/**
 * Rotas REST para gerenciamento de projetos (`/api/projects`).
 * Inclui listagem com contadores agregados, criação, leitura individual,
 * atualização parcial e exclusão em cascata (incluindo arquivos de print no disco).
 */
import { Router } from 'express';
import { db, removeUploadFile } from '../db.js';

const router = Router();
const VALID_STATUSES = new Set(['active', 'paused', 'done']);

const SELECT_PROJECT_WITH_COUNTS = `
  SELECT
    p.*,
    (SELECT COUNT(*) FROM timeline_entries te WHERE te.project_id = p.id) AS entries_count,
    (SELECT COUNT(*) FROM screenshots s WHERE s.project_id = p.id) AS screenshots_count,
    (SELECT COUNT(*) FROM prompts pr WHERE pr.project_id = p.id) AS prompts_count
  FROM projects p
`;

// GET /api/projects — Lista todos os projetos ordenados pelo mais recentemente atualizado.
router.get('/', (_req, res) => {
  const rows = db
    .prepare(`${SELECT_PROJECT_WITH_COUNTS} ORDER BY p.updated_at DESC, p.id DESC`)
    .all();
  res.json(rows);
});

// POST /api/projects — Cria um novo projeto.
router.post('/', (req, res) => {
  const { name, description = '', status = 'active', tags = '', local_path = '' } = req.body ?? {};
  const trimmedName = String(name ?? '').trim();

  if (!trimmedName) {
    return res.status(400).json({ error: 'O nome do projeto é obrigatório.' });
  }
  if (!VALID_STATUSES.has(status)) {
    return res.status(400).json({ error: 'Status inválido. Use active, paused ou done.' });
  }

  const result = db
    .prepare(
      `INSERT INTO projects (name, description, status, tags, local_path)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(
      trimmedName,
      String(description ?? '').trim(),
      status,
      String(tags ?? '').trim(),
      String(local_path ?? '').trim()
    );

  const created = db
    .prepare(`${SELECT_PROJECT_WITH_COUNTS} WHERE p.id = ?`)
    .get(Number(result.lastInsertRowid));

  return res.status(201).json(created);
});

// GET /api/projects/:id — Retorna os detalhes de um projeto específico.
router.get('/:id', (req, res) => {
  const projectId = Number(req.params.id);
  if (!Number.isInteger(projectId) || projectId <= 0) {
    return res.status(400).json({ error: 'ID de projeto inválido.' });
  }

  const project = db.prepare(`${SELECT_PROJECT_WITH_COUNTS} WHERE p.id = ?`).get(projectId);
  if (!project) {
    return res.status(404).json({ error: 'Projeto não encontrado.' });
  }

  return res.json(project);
});

// PATCH /api/projects/:id — Atualiza campos de um projeto existente.
router.patch('/:id', (req, res) => {
  const projectId = Number(req.params.id);
  if (!Number.isInteger(projectId) || projectId <= 0) {
    return res.status(400).json({ error: 'ID de projeto inválido.' });
  }

  const existing = db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
  if (!existing) {
    return res.status(404).json({ error: 'Projeto não encontrado.' });
  }

  const body = req.body ?? {};
  const nextName = body.name !== undefined ? String(body.name).trim() : existing.name;
  const nextDescription =
    body.description !== undefined ? String(body.description).trim() : existing.description;
  const nextStatus = body.status !== undefined ? String(body.status) : existing.status;
  const nextTags = body.tags !== undefined ? String(body.tags).trim() : existing.tags;
  const nextLocalPath =
    body.local_path !== undefined ? String(body.local_path).trim() : existing.local_path;

  if (!nextName) {
    return res.status(400).json({ error: 'O nome do projeto não pode ficar vazio.' });
  }
  if (!VALID_STATUSES.has(nextStatus)) {
    return res.status(400).json({ error: 'Status inválido. Use active, paused ou done.' });
  }

  db.prepare(
    `UPDATE projects
     SET name = ?, description = ?, status = ?, tags = ?, local_path = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(nextName, nextDescription, nextStatus, nextTags, nextLocalPath, projectId);

  const updated = db.prepare(`${SELECT_PROJECT_WITH_COUNTS} WHERE p.id = ?`).get(projectId);
  return res.json(updated);
});

// DELETE /api/projects/:id — Remove o projeto, seus registros em cascata e todas as imagens em disco.
router.delete('/:id', (req, res) => {
  const projectId = Number(req.params.id);
  if (!Number.isInteger(projectId) || projectId <= 0) {
    return res.status(400).json({ error: 'ID de projeto inválido.' });
  }

  const existing = db.prepare('SELECT id FROM projects WHERE id = ?').get(projectId);
  if (!existing) {
    return res.status(404).json({ error: 'Projeto não encontrado.' });
  }

  // Coleta os arquivos físicos antes do DELETE CASCADE remover as linhas da tabela screenshots.
  const shots = db
    .prepare('SELECT file_path FROM screenshots WHERE project_id = ?')
    .all(projectId);

  db.prepare('DELETE FROM projects WHERE id = ?').run(projectId);

  for (const shot of shots) {
    removeUploadFile(shot.file_path);
  }

  return res.status(204).send();
});

export default router;
