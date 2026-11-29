import { v4 as uuidv4 } from 'uuid';

export { uuidv4 as generateId };

export function generateOrderNumber(): string {
  const date = new Date();
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const rand = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
  return `NVC-${y}${m}${d}-${rand}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function successResponse<T>(data: T, message?: string) {
  return { success: true, data, message };
}

export function errorResponse(message: string, error?: string) {
  return { success: false, message, error };
}
