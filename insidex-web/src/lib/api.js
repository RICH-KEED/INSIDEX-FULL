const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

async function http(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status}: ${text}`);
  }
  return res.json();
}

export const api = {
  createChat: () => http('/chats', { method: 'POST' }),
  analyze: (stock, chat_id) => http('/analyze', { method: 'POST', body: JSON.stringify({ stock, chat_id }) }),
  ask: (question, chat_id) => http('/ask', { method: 'POST', body: JSON.stringify({ question, chat_id }) }),
  context: (query, k, chat_id) => http('/context', { method: 'POST', body: JSON.stringify({ query, k, chat_id }) }),
};

export default api; 