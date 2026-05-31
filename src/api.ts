const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:5001/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) throw new Error(await res.text());
  if (res.status === 204) return undefined as T;
  return res.json();
}

export interface SermonDoc {
  id: number;
  title: string;
  fileName: string;
  pageCount: number;
  uploadedAt: string;
  isIndexed: boolean;
  indexedAt: string | null;
}

export interface IndexStatus {
  isRunning: boolean;
  total: number;
  completed: number;
  failed: number;
  currentFile: string;
  errors: string[];
}

export interface SermonPage {
  pageNumber: number;
  text: string;
}

export interface Citation {
  documentTitle: string;
  fileName: string;
  pageNumber: number;
}

export interface ChatResponse {
  answer: string;
  citations: Citation[];
}

export const getSermonDocs = () => request<SermonDoc[]>('/sermon-docs');
export const getSermonPages = (id: number) => request<SermonPage[]>(`/sermon-docs/${id}/pages`);
export const getIndexStatus = () => request<IndexStatus>('/sermon-docs/index-status');
export const indexAll = () => request<{ message: string; queued: number }>('/sermon-docs/index-all', { method: 'POST' });
export const chatSearch = (question: string) =>
  request<ChatResponse>('/search/chat', { method: 'POST', body: JSON.stringify({ question }) });
