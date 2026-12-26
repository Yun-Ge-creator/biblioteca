/**
 * Rotas REST para a Linha do Tempo (`timeline_entries`).
 * Permite listar e adicionar entradas em um projeto, além de excluir entradas por ID.
 */
import { Router } from 'express';
import { db, touchProject } from '../db.js';

const router = Router();
const VALID_TYPES = new Set(['update', 'bug', 'decision', 'note']);

// GET /api/projects/:id/entries — Lista entradas do projeto da mais recente para a mais antiga.
router.get('/projects/:id/entries', (req, res) => {
  const projectId = Number(req.params.id);
  if (!Number.isInteger(projectId) || projectId <= 0) {
    return res.status(400).json({ error: 'ID de projeto inválido.' });
  }

  const project = db.prepare('SELECT id FROM projects WHERE id = ?').get(projectId);
  if (!project) {
    return res.status(404).json({ error: 'Projeto não encontrado.' });
  }

  const entries = db
    .prepare(
      `SELECT * FROM timeline_entries
       WHERE project_id = ?
       ORDER BY created_at DESC, id DESC`
    )
    .all(projectId);

  return res.json(entries);
});

// POST /api/projects/:id/entries — Registra uma nova entrada na linha do tempo.
router.post('/projects/:id/entries', (req, res) => {
  const projectId = Number(req.params.id);
  if (!Number.isInteger(projectId) || projectId <= 0) {
    return res.status(400).json({ error: 'ID de projeto inválido.' });
  }

  const project = db.prepare('SELECT id FROM projects WHERE id = ?').get(projectId);
  if (!project) {
    return res.status(404).json({ error: 'Projeto não encontrado.' });
  }

  const { type = 'update', title, content = '' } = req.body ?? {};
  const trimmedTitle = String(title ?? '').trim();

  if (!trimmedTitle) {
    return res.status(400).json({ error: 'O título da entrada é obrigatório.' });
  }
  if (!VALID_TYPES.has(type)) {
    return res.status(400).json({ error: 'Tipo inválido. Use update, bug, decision ou note.' });
  }

  const result = db
    .prepare(
      `INSERT INTO timeline_entries (project_id, type, title, content)
       VALUES (?, ?, ?, ?)`
    )
    .run(projectId, type, trimmedTitle, String(content ?? '').trim());

  touchProject(projectId);

  const created = db
    .prepare('SELECT * FROM timeline_entries WHERE id = ?')
    .get(Number(result.lastInsertRowid));

  return res.status(201).json(created);
});

// DELETE /api/entries/:entryId — Remove uma entrada da linha do tempo.
router.delete('/entries/:entryId', (req, res) => {
  const entryId = Number(req.params.entryId);
  if (!Number.isInteger(entryId) || entryId <= 0) {
    return res.status(400).json({ error: 'ID de entrada inválido.' });
  }

  const existing = db.prepare('SELECT id, project_id FROM timeline_entries WHERE id = ?').get(entryId);
  if (!existing) {
    return res.status(404).json({ error: 'Entrada não encontrada.' });
  }

  db.prepare('DELETE FROM timeline_entries WHERE id = ?').run(entryId);
  touchProject(existing.project_id);

  return res.status(204).send();
});

export default router;
