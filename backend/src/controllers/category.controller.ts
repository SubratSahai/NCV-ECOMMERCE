import { Request, Response, NextFunction } from 'express';
import * as categoryRepo from '../repositories/category.repository';
import { buildCategoryTree } from '../repositories/category.repository';
import { successResponse } from '../utils/helpers';
import { createError } from '../middleware/errorHandler';

export function listCategories(req: Request, res: Response, next: NextFunction): void {
  try {
    const all = categoryRepo.findAllCategories();
    const tree = buildCategoryTree(all);
    res.json(successResponse(tree));
  } catch (err) { next(err); }
}

export function getCategory(req: Request, res: Response, next: NextFunction): void {
  try {
    const cat = categoryRepo.findCategoryBySlug(req.params.slug);
    if (!cat) throw createError('Category not found', 404);
    res.json(successResponse(cat));
  } catch (err) { next(err); }
}

export function createCategory(req: Request, res: Response, next: NextFunction): void {
  try {
    res.status(201).json(successResponse(categoryRepo.createCategory(req.body)));
  } catch (err) { next(err); }
}

export function updateCategory(req: Request, res: Response, next: NextFunction): void {
  try {
    const cat = categoryRepo.updateCategory(req.params.id, req.body);
    if (!cat) throw createError('Category not found', 404);
    res.json(successResponse(cat));
  } catch (err) { next(err); }
}

export function deleteCategory(req: Request, res: Response, next: NextFunction): void {
  try {
    categoryRepo.deleteCategory(req.params.id);
    res.json(successResponse(null, 'Category deleted'));
  } catch (err) { next(err); }
}
