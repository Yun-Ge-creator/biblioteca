/**
 * Rotas REST para a Galeria de Prints (`screenshots`).
 * Configura upload via Multer para `data/uploads/` com nomes únicos, validação de
 * tipo de imagem (PNG, JPG, WEBP, GIF) e limite de 10 MB, além de exclusão sincronizada com o disco.
 */
import crypto from 'node:crypto';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import { db, UPLOADS_DIR, removeUploadFile, touchProject } from '../db.js';

const router = Router();

const ALLOWED_MIME_TYPES = new Map([
  ['image/png', '.png'],
  ['image/jpeg', '.jpg'],
  ['image/webp', '.webp'],
  ['image/gif', '.gif']
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = ALLOWED_MIME_TYPES.get(file.mimetype) || path.extname(file.originalname).toLowerCase() || '.png';
    const uniqueName = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10 MB
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      const err = new Error('Formato não suportado. Envie apenas PNG, JPG, WEBP ou GIF.');
      err.statusCode = 400;
      return cb(err);
    }
    return cb(null, true);
  }
});

// GET /api/projects/:id/screenshots — Lista prints do projeto do mais recente para o mais antigo.
router.get('/projects/:id/screenshots', (req, res) => {
  const projectId = Number(req.params.id);
  if (!Number.isInteger(projectId) || projectId <= 0) {
    return res.status(400).json({ error: 'ID de projeto inválido.' });
  }

  const project = db.prepare('SELECT id FROM projects WHERE id = ?').get(projectId);
  if (!project) {
    return res.status(404).json({ error: 'Projeto não encontrado.' });
  }

  const shots = db
    .prepare(
      `SELECT * FROM screenshots
       WHERE project_id = ?
       ORDER BY created_at DESC, id DESC`
    )
    .all(projectId);

  return res.json(shots);
});

// POST /api/projects/:id/screenshots — Faz upload de um print e registra no banco.
router.post('/projects/:id/screenshots', (req, res, next) => {
  const projectId = Number(req.params.id);
  if (!Number.isInteger(projectId) || projectId <= 0) {
    return res.status(400).json({ error: 'ID de projeto inválido.' });
  }

  const project = db.prepare('SELECT id FROM projects WHERE id = ?').get(projectId);
  if (!project) {
    return res.status(404).json({ error: 'Projeto não encontrado.' });
  }

  upload.single('image')(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'A imagem ultrapassa o limite máximo de 10 MB.' });
      }
      return res.status(err.statusCode || 400).json({ error: err.message || 'Erro no upload da imagem.' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Nenhuma imagem foi enviada no campo "image".' });
    }

    const rawTitle = String(req.body?.title ?? '').trim();
    const fallbackTitle = path.parse(req.file.originalname || 'Captura').name;
    const finalTitle = rawTitle || fallbackTitle;

    let entryId = null;
    if (req.body?.entry_id !== undefined && req.body.entry_id !== '') {
      const parsedEntryId = Number(req.body.entry_id);
      if (Number.isInteger(parsedEntryId) && parsedEntryId > 0) {
        const entryExists = db
          .prepare('SELECT id FROM timeline_entries WHERE id = ? AND project_id = ?')
          .get(parsedEntryId, projectId);
        if (entryExists) {
          entryId = parsedEntryId;
        }
      }
    }

    try {
      const result = db
        .prepare(
          `INSERT INTO screenshots (project_id, entry_id, title, file_path)
           VALUES (?, ?, ?, ?)`
        )
        .run(projectId, entryId, finalTitle, req.file.filename);

      touchProject(projectId);

      const created = db
        .prepare('SELECT * FROM screenshots WHERE id = ?')
        .get(Number(result.lastInsertRowid));

      return res.status(201).json(created);
    } catch (dbErr) {
      removeUploadFile(req.file.filename);
      return next(dbErr);
    }
  });
});

// DELETE /api/screenshots/:shotId — Remove o registro do banco e o arquivo físico do disco.
router.delete('/screenshots/:shotId', (req, res) => {
  const shotId = Number(req.params.shotId);
  if (!Number.isInteger(shotId) || shotId <= 0) {
    return res.status(400).json({ error: 'ID de print inválido.' });
  }

  const existing = db.prepare('SELECT * FROM screenshots WHERE id = ?').get(shotId);
  if (!existing) {
    return res.status(404).json({ error: 'Print não encontrado.' });
  }

  db.prepare('DELETE FROM screenshots WHERE id = ?').run(shotId);
  removeUploadFile(existing.file_path);
  touchProject(existing.project_id);

  return res.status(204).send();
});

export default router;
