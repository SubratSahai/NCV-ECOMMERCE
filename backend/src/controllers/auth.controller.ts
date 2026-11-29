import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/auth.service';
import { AuthRequest } from '../middleware/auth';
import { successResponse } from '../utils/helpers';

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await authService.registerCustomer(req.body);
    res.status(201).json(successResponse(result, 'Registration successful'));
  } catch (err) { next(err); }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password, type } = req.body;
    let result;
    if (type === 'admin') {
      result = await authService.loginAdmin(email, password);
    } else {
      result = await authService.loginCustomer(email, password);
    }
    res.json(successResponse(result, 'Login successful'));
  } catch (err) { next(err); }
}

export function logout(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    if (req.user) authService.logoutCustomer(req.user.id);
    res.json(successResponse(null, 'Logged out'));
  } catch (err) { next(err); }
}

export async function refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) { res.status(400).json({ success: false, message: 'Refresh token required' }); return; }
    const tokens = await authService.refreshCustomerToken(refreshToken);
    res.json(successResponse(tokens));
  } catch (err) { next(err); }
}

export function requestOtp(req: Request, res: Response, next: NextFunction): void {
  try {
    const result = authService.requestOtp(req.body.email);
    res.json(successResponse(result));
  } catch (err) { next(err); }
}

export function verifyOtp(req: Request, res: Response, next: NextFunction): void {
  try {
    const result = authService.verifyOtp(req.body.email, req.body.otp);
    res.json(successResponse(result));
  } catch (err) { next(err); }
}
