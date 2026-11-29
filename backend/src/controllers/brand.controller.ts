import { Request, Response, NextFunction } from 'express';
import * as brandRepo from '../repositories/brand.repository';
import { successResponse } from '../utils/helpers';
import { createError } from '../middleware/errorHandler';

export function listBrands(_req: Request, res: Response, next: NextFunction): void {
  try {
    res.json(successResponse(brandRepo.findAllBrands()));
  } catch (err) { next(err); }
}

export function getBrand(req: Request, res: Response, next: NextFunction): void {
  try {
    const brand = brandRepo.findBrandBySlug(req.params.slug);
    if (!brand) throw createError('Brand not found', 404);
    res.json(successResponse(brand));
  } catch (err) { next(err); }
}

export function createBrand(req: Request, res: Response, next: NextFunction): void {
  try {
    res.status(201).json(successResponse(brandRepo.createBrand(req.body)));
  } catch (err) { next(err); }
}

export function updateBrand(req: Request, res: Response, next: NextFunction): void {
  try {
    const brand = brandRepo.updateBrand(req.params.id, req.body);
    if (!brand) throw createError('Brand not found', 404);
    res.json(successResponse(brand));
  } catch (err) { next(err); }
}

export function deleteBrand(req: Request, res: Response, next: NextFunction): void {
  try {
    brandRepo.deleteBrand(req.params.id);
    res.json(successResponse(null, 'Brand deleted'));
  } catch (err) { next(err); }
}
