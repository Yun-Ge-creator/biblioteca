/**
 * Cliente HTTP centralizado para a API local da Biblioteca (http://localhost:3001).
 */
export const API_BASE_URL = 'http://localhost:3001';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, options);

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    throw new Error(data?.error || 'Não foi possível concluir a requisição.');
  }

  return data;
}

export function getUploadUrl(filePath) {
  return `${API_BASE_URL}/uploads/${encodeURIComponent(filePath)}`;
}

// Projetos
export const api = {
  listProjects: () => request('/api/projects'),
  getProject: (id) => request(`/api/projects/${id}`),
  createProject: (payload) =>
    request('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }),
  updateProject: (id, payload) =>
    request(`/api/projects/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }),
  deleteProject: (id) =>
    request(`/api/projects/${id}`, {
      method: 'DELETE'
    }),

  // Linha do Tempo
  listEntries: (projectId) => request(`/api/projects/${projectId}/entries`),
  createEntry: (projectId, payload) =>
    request(`/api/projects/${projectId}/entries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }),
  deleteEntry: (entryId) =>
    request(`/api/entries/${entryId}`, {
      method: 'DELETE'
    }),

  // Galeria de Prints
  listScreenshots: (projectId) => request(`/api/projects/${projectId}/screenshots`),
  uploadScreenshot: (projectId, file, title = '') => {
    const formData = new FormData();
    formData.append('image', file);
    if (title.trim()) {
      formData.append('title', title.trim());
    }
    return request(`/api/projects/${projectId}/screenshots`, {
      method: 'POST',
      body: formData
    });
  },
  deleteScreenshot: (shotId) =>
    request(`/api/screenshots/${shotId}`, {
      method: 'DELETE'
    }),

  // Cofre de Prompts
  listPrompts: (projectId) => request(`/api/projects/${projectId}/prompts`),
  createPrompt: (projectId, payload) =>
    request(`/api/projects/${projectId}/prompts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }),
  updatePrompt: (promptId, payload) =>
    request(`/api/prompts/${promptId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }),
  deletePrompt: (promptId) =>
    request(`/api/prompts/${promptId}`, {
      method: 'DELETE'
    })
};
