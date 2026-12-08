import { Request, Response, NextFunction } from 'express';
import { Product } from '../models';
import * as productService from '../services/product.service';
import { successResponse } from '../utils/helpers';

export function listProducts(req: Request, res: Response, next: NextFunction): void {
  try {
    const parseList = (val: unknown): string[] | undefined => {
      if (!val) return undefined;
      if (Array.isArray(val)) return val.map(String).filter(Boolean);
      return String(val).split(',').map((s) => s.trim()).filter(Boolean);
    };

    const wattageList = parseList(req.query.wattages)?.map(Number).filter((n) => !Number.isNaN(n));
    const ipList = parseList(req.query.ip_rating);
    const colourList = parseList(req.query.colour_temperature ?? req.query.colour_temp);
    const appList = parseList(req.query.application);

    let sortBy = req.query.sort_by as string | undefined;
    let sortOrder = (req.query.sort_order as 'asc' | 'desc') || 'desc';
    const sortParam = req.query.sort as string | undefined;
    if (sortParam === 'price_asc') { sortBy = 'price'; sortOrder = 'asc'; }
    else if (sortParam === 'price_desc') { sortBy = 'price'; sortOrder = 'desc'; }
    else if (sortParam === 'wattage_asc') { sortBy = 'wattage'; sortOrder = 'asc'; }
    else if (sortParam === 'name_asc') { sortBy = 'name'; sortOrder = 'asc'; }
    else if (sortParam === 'newest') { sortBy = 'created_at'; sortOrder = 'desc'; }

    const filters = {
      brand: req.query.brand as string | undefined,
      category: req.query.category as string | undefined,
      search: (req.query.q ?? req.query.search) as string | undefined,
      wattage: req.query.wattage ? Number(req.query.wattage) : undefined,
      wattages: wattageList,
      minWattage: req.query.min_wattage ? Number(req.query.min_wattage) : undefined,
      maxWattage: req.query.max_wattage ? Number(req.query.max_wattage) : undefined,
      ipRatings: ipList,
      colourTemps: colourList,
      applications: appList,
      availability: req.query.availability === 'true' || req.query.in_stock === 'true',
      isFeatured: req.query.featured === 'true' || req.query.is_featured === 'true',
      isBestSeller: req.query.best_sellers === 'true' || req.query.is_best_seller === 'true',
      isNew: req.query.new_arrivals === 'true' || req.query.is_new === 'true',
      isTrending: req.query.trending === 'true' || req.query.is_trending === 'true',
      specialOffers: req.query.special_offers === 'true',
      sortBy,
      sortOrder,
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
