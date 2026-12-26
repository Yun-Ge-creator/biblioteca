/**
 * Rotas REST para o Cofre de Prompts (`prompts`).
 * Suporta listagem por projeto, criação, edição parcial e exclusão.
 */
import { Router } from 'express';
import { db, touchProject } from '../db.js';

const router = Router();

// GET /api/projects/:id/prompts — Lista os prompts salvos no projeto.
router.get('/projects/:id/prompts', (req, res) => {
  const projectId = Number(req.params.id);
  if (!Number.isInteger(projectId) || projectId <= 0) {
    return res.status(400).json({ error: 'ID de projeto inválido.' });
  }

  const project = db.prepare('SELECT id FROM projects WHERE id = ?').get(projectId);
  if (!project) {
    return res.status(404).json({ error: 'Projeto não encontrado.' });
  }

  const prompts = db
    .prepare(
      `SELECT * FROM prompts
       WHERE project_id = ?
       ORDER BY created_at DESC, id DESC`
    )
    .all(projectId);

  return res.json(prompts);
});

// POST /api/projects/:id/prompts — Salva um novo prompt no cofre do projeto.
router.post('/projects/:id/prompts', (req, res) => {
  const projectId = Number(req.params.id);
  if (!Number.isInteger(projectId) || projectId <= 0) {
    return res.status(400).json({ error: 'ID de projeto inválido.' });
  }

  const project = db.prepare('SELECT id FROM projects WHERE id = ?').get(projectId);
  if (!project) {
    return res.status(404).json({ error: 'Projeto não encontrado.' });
  }

  const { title, goal = '', content } = req.body ?? {};
  const trimmedTitle = String(title ?? '').trim();
  const trimmedContent = String(content ?? '').trim();

  if (!trimmedTitle) {
    return res.status(400).json({ error: 'O título do prompt é obrigatório.' });
  }
  if (!trimmedContent) {
    return res.status(400).json({ error: 'O texto do prompt é obrigatório.' });
  }

  const result = db
    .prepare(
      `INSERT INTO prompts (project_id, title, goal, content)
       VALUES (?, ?, ?, ?)`
    )
    .run(projectId, trimmedTitle, String(goal ?? '').trim(), trimmedContent);

  touchProject(projectId);

  const created = db
    .prepare('SELECT * FROM prompts WHERE id = ?')
    .get(Number(result.lastInsertRowid));

  return res.status(201).json(created);
});

// PATCH /api/prompts/:promptId — Atualiza título, objetivo ou conteúdo de um prompt.
router.patch('/prompts/:promptId', (req, res) => {
  const promptId = Number(req.params.promptId);
  if (!Number.isInteger(promptId) || promptId <= 0) {
    return res.status(400).json({ error: 'ID de prompt inválido.' });
  }

  const existing = db.prepare('SELECT * FROM prompts WHERE id = ?').get(promptId);
  if (!existing) {
    return res.status(404).json({ error: 'Prompt não encontrado.' });
  }

  const body = req.body ?? {};
  const nextTitle = body.title !== undefined ? String(body.title).trim() : existing.title;
  const nextGoal = body.goal !== undefined ? String(body.goal).trim() : existing.goal;
  const nextContent = body.content !== undefined ? String(body.content).trim() : existing.content;

  if (!nextTitle) {
    return res.status(400).json({ error: 'O título do prompt não pode ficar vazio.' });
  }
  if (!nextContent) {
    return res.status(400).json({ error: 'O texto do prompt não pode ficar vazio.' });
  }

  db.prepare('UPDATE prompts SET title = ?, goal = ?, content = ? WHERE id = ?').run(
    nextTitle,
    nextGoal,
    nextContent,
    promptId
  );

  touchProject(existing.project_id);

  const updated = db.prepare('SELECT * FROM prompts WHERE id = ?').get(promptId);
  return res.json(updated);
});

// DELETE /api/prompts/:promptId — Exclui um prompt do cofre.
router.delete('/prompts/:promptId', (req, res) => {
  const promptId = Number(req.params.promptId);
  if (!Number.isInteger(promptId) || promptId <= 0) {
    return res.status(400).json({ error: 'ID de prompt inválido.' });
  }

  const existing = db.prepare('SELECT id, project_id FROM prompts WHERE id = ?').get(promptId);
  if (!existing) {
    return res.status(404).json({ error: 'Prompt não encontrado.' });
  }

  db.prepare('DELETE FROM prompts WHERE id = ?').run(promptId);
  touchProject(existing.project_id);

  return res.status(204).send();
});

export default router;
