import { Request, Response, NextFunction } from 'express';
import { Product } from '../models';
import * as productService from '../services/product.service';
import { successResponse } from '../utils/helpers';

export function listProducts(req: Request, res: Response, next: NextFunction): void {
  try {
    const filters = {
      brand: req.query.brand as string | undefined,
      category: req.query.category as string | undefined,
      wattage: req.query.wattage ? Number(req.query.wattage) : undefined,
      ipRating: req.query.ip_rating as string | undefined,
      colourTemp: req.query.colour_temp as string | undefined,
      application: req.query.application as string | undefined,
      availability: req.query.availability === 'true',
      sortBy: req.query.sort_by as string | undefined,
      sortOrder: (req.query.sort_order as 'asc' | 'desc') || 'desc',
      page: req.query.page ? Number(req.query.page) : 1,
      limit: req.query.limit ? Number(req.query.limit) : 20,
    };
    res.json(successResponse(productService.listProducts(filters)));
  } catch (err) { next(err); }
}

export function searchProducts(req: Request, res: Response, next: NextFunction): void {
  try {
    const q = req.query.q as string;
    const limit = req.query.limit ? Number(req.query.limit) : 20;
    res.json(successResponse(productService.searchProductsFts(q, limit)));
  } catch (err) { next(err); }
}

export function getProduct(req: Request, res: Response, next: NextFunction): void {
  try {
    res.json(successResponse(productService.getProductDetail(req.params.slug)));
  } catch (err) { next(err); }
}

export function getRelated(req: Request, res: Response, next: NextFunction): void {
  try {
    res.json(successResponse(productService.getRelatedProducts(req.params.id)));
  } catch (err) { next(err); }
}

export function getFrequentlyBoughtTogether(req: Request, res: Response, next: NextFunction): void {
  try {
    // Simplified: return related products as FBT
    res.json(successResponse(productService.getRelatedProducts(req.params.id)));
  } catch (err) { next(err); }
}

export function createProduct(req: Request, res: Response, next: NextFunction): void {
  try {
    res.status(201).json(successResponse(productService.createProduct(req.body)));
  } catch (err) { next(err); }
}

export function updateProduct(req: Request, res: Response, next: NextFunction): void {
  try {
    res.json(successResponse(productService.updateProduct(req.params.id, req.body)));
  } catch (err) { next(err); }
}

export function deleteProduct(req: Request, res: Response, next: NextFunction): void {
  try {
    productService.deleteProduct(req.params.id);
    res.json(successResponse(null, 'Product deleted'));
  } catch (err) { next(err); }
}

export function bulkImport(req: Request, res: Response, next: NextFunction): void {
  try {
    const products = req.body.products as Partial<Product>[];
    const results = products.map((p) => productService.createProduct(p));
    res.status(201).json(successResponse({ imported: results.length }, 'Products imported'));
  } catch (err) { next(err); }
}
