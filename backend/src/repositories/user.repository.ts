import { getDb } from '../config/database';
import { User } from '../models';
import { generateId } from '../utils/helpers';

export function findUserByEmail(email: string): User | undefined {
  return getDb().prepare('SELECT * FROM users WHERE email = ?').get(email) as User | undefined;
}

export function findUserById(id: string): User | undefined {
  return getDb().prepare('SELECT u.*, r.name as role_name FROM users u JOIN roles r ON r.id = u.role_id WHERE u.id = ?').get(id) as User | undefined;
}

export function createUser(data: { email: string; password_hash: string; name: string; role_id: string }): User {
  const db = getDb();
  const id = generateId();
  const now = new Date().toISOString();
  db.prepare('INSERT INTO users (id, email, password_hash, name, role_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)').run(id, data.email, data.password_hash, data.name, data.role_id, now, now);
  return findUserById(id) as User;
}

export function findRoleByName(name: string): { id: string; name: string } | undefined {
  return getDb().prepare('SELECT * FROM roles WHERE name = ?').get(name) as { id: string; name: string } | undefined;
}

export function saveUserRefreshToken(userId: string, token: string): void {
  getDb().prepare('UPDATE users SET refresh_token = ? WHERE id = ?').run(token, userId);
}

export function clearUserRefreshToken(userId: string): void {
  getDb().prepare('UPDATE users SET refresh_token = NULL WHERE id = ?').run(userId);
}

export function findAllUsers(page: number, limit: number) {
  const offset = (page - 1) * limit;
  const data = getDb().prepare('SELECT u.id, u.email, u.name, u.is_active, u.created_at, r.name as role FROM users u JOIN roles r ON r.id = u.role_id LIMIT ? OFFSET ?').all(limit, offset);
  const total = (getDb().prepare('SELECT COUNT(*) as cnt FROM users').get() as { cnt: number }).cnt;
  return { data, total };
}

export function hasUserWithRole(roleId: string): boolean {
  const row = getDb().prepare('SELECT id FROM users WHERE role_id = ? LIMIT 1').get(roleId) as { id: string } | undefined;
  return Boolean(row);
}

export function updateUserCredentials(
  userId: string,
  data: { email?: string; password_hash?: string; name?: string }
): User | undefined {
  const db = getDb();
  const sets: string[] = [];
  const params: unknown[] = [];

  if (data.email !== undefined) {
    sets.push('email = ?');
    params.push(data.email);
  }
  if (data.password_hash !== undefined) {
    sets.push('password_hash = ?');
    params.push(data.password_hash);
  }
  if (data.name !== undefined) {
    sets.push('name = ?');
    params.push(data.name);
  }

  if (sets.length > 0) {
    sets.push("updated_at = datetime('now')");
    params.push(userId);
    db.prepare(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`).run(...params);
  }

  return findUserById(userId);
}
