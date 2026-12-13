import * as customerRepo from '../repositories/customer.repository';
import * as userRepo from '../repositories/user.repository';
import { hashPassword, comparePassword } from '../utils/password';
import { generateTokenPair, verifyRefreshToken } from '../utils/jwt';
import { createError } from '../middleware/errorHandler';

// Customer auth
export async function registerCustomer(data: {
  email: string; password: string; first_name: string; last_name: string;
  phone?: string; company_name?: string; customer_type?: string;
}) {
  const existing = customerRepo.findCustomerByEmail(data.email);
  if (existing) throw createError('Email already registered', 409);

  const password_hash = await hashPassword(data.password);
  const customer = customerRepo.createCustomer({ ...data, password_hash, customer_type: (data.customer_type as 'retail' | 'dealer' | 'oem' | 'project') ?? 'retail' });

  const tokens = generateTokenPair({ sub: customer.id, email: customer.email, role: 'customer', type: 'customer' });
  customerRepo.saveRefreshToken(customer.id, tokens.refreshToken);

  const { password_hash: _, ...safeCustomer } = customer;
  return { customer: safeCustomer, ...tokens };
}

export async function loginCustomer(email: string, password: string) {
  const customer = customerRepo.findCustomerByEmail(email);
  if (!customer) throw createError('Invalid credentials', 401);
  if (!customer.is_active) throw createError('Account is disabled', 403);

  const valid = await comparePassword(password, customer.password_hash);
  if (!valid) throw createError('Invalid credentials', 401);

  const tokens = generateTokenPair({ sub: customer.id, email: customer.email, role: 'customer', type: 'customer' });
  customerRepo.saveRefreshToken(customer.id, tokens.refreshToken);

  const { password_hash: _, ...safeCustomer } = customer;
  return { customer: safeCustomer, ...tokens };
}

export function logoutCustomer(customerId: string) {
  customerRepo.clearRefreshToken(customerId);
}

export async function refreshCustomerToken(refreshToken: string) {
  try {
    const payload = verifyRefreshToken(refreshToken);
    const customer = customerRepo.findCustomerById(payload.sub);
    if (!customer) throw createError('User not found', 404);

    const tokens = generateTokenPair({ sub: customer.id, email: customer.email, role: 'customer', type: 'customer' });
    customerRepo.saveRefreshToken(customer.id, tokens.refreshToken);
    return tokens;
  } catch {
    throw createError('Invalid refresh token', 401);
  }
}

// Admin auth
export async function loginAdmin(email: string, password: string) {
  const user = userRepo.findUserByEmail(email);
  if (!user) throw createError('Invalid credentials', 401);
  if (!user.is_active) throw createError('Account is disabled', 403);

  const valid = await comparePassword(password, user.password_hash);
  if (!valid) throw createError('Invalid credentials', 401);

  const userWithRole = userRepo.findUserById(user.id) as { role_name?: string } & typeof user;
  const roleName = userWithRole.role_name ?? 'admin';

  const tokens = generateTokenPair({ sub: user.id, email: user.email, role: roleName, type: 'admin' });
  userRepo.saveUserRefreshToken(user.id, tokens.refreshToken);

  const { password_hash: _, ...safeUser } = user;
  return { user: safeUser, ...tokens };
}

export async function updateAdminCredentials(
  userId: string,
  input: { current_password: string; new_email?: string; new_password?: string; name?: string }
) {
  const user = userRepo.findUserById(userId) as (typeof userRepo.findUserById extends (...args: never[]) => infer R ? Exclude<R, undefined> & { role_name?: string } : never) | undefined;
  if (!user) throw createError('Admin user not found', 404);

  const valid = await comparePassword(input.current_password, user.password_hash);
  if (!valid) throw createError('Current password is incorrect', 401);

  const updates: { email?: string; password_hash?: string; name?: string } = {};

  if (input.new_email && input.new_email.trim().toLowerCase() !== user.email.toLowerCase()) {
    const normalizedEmail = input.new_email.trim().toLowerCase();
    const conflict = userRepo.findUserByEmail(normalizedEmail);
    if (conflict && conflict.id !== userId) {
      throw createError('This email ID is already in use by another admin account', 409);
    }
    updates.email = normalizedEmail;
  }

  if (input.new_password && input.new_password.trim().length > 0) {
    updates.password_hash = await hashPassword(input.new_password.trim());
  }

  if (input.name && input.name.trim().length > 0 && input.name.trim() !== user.name) {
    updates.name = input.name.trim();
  }

  const updated = userRepo.updateUserCredentials(userId, updates);
  if (!updated) throw createError('Failed to update credentials', 500);

  const roleName = (updated as { role_name?: string }).role_name ?? 'admin';
  const tokens = generateTokenPair({
    sub: updated.id,
    email: updated.email,
    role: roleName,
    type: 'admin',
  });
  userRepo.saveUserRefreshToken(updated.id, tokens.refreshToken);

  const { password_hash: _, ...safeUser } = updated;
  return { user: safeUser, ...tokens };
}

// Mock OTP
const otpStore = new Map<string, { otp: string; expiresAt: number }>();

export function requestOtp(email: string) {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  otpStore.set(email, { otp, expiresAt: Date.now() + 10 * 60 * 1000 });
  console.log(`[OTP] Mock OTP for ${email}: ${otp}`);
  return { message: 'OTP sent (check server console in dev mode)' };
}

export function verifyOtp(email: string, otp: string) {
  const record = otpStore.get(email);
  if (!record || record.otp !== otp || Date.now() > record.expiresAt) {
    throw createError('Invalid or expired OTP', 400);
  }
  otpStore.delete(email);

  const customer = customerRepo.findCustomerByEmail(email);
  if (customer) {
    customerRepo.updateCustomer(customer.id, { is_verified: 1 as unknown as number });
  }
  return { message: 'OTP verified' };
}
