import { Product } from '../models';
import * as productRepo from '../repositories/product.repository';
import { ProductFilters } from '../repositories/product.repository';
import { buildPaginatedResponse } from '../utils/pagination';
import { createError } from '../middleware/errorHandler';

export function listProducts(filters: ProductFilters) {
  const { data, total } = productRepo.findProducts(filters);
  const enriched = data.map((p) => ({
    ...p,
    images: productRepo.findProductImages(p.id),
  }));
  return buildPaginatedResponse(enriched, total, filters.page || 1, filters.limit || 20);
}

export function getProductDetail(slug: string) {
  const product = productRepo.findProductBySlug(slug);
  if (!product) throw createError('Product not found', 404);

  const images = productRepo.findProductImages(product.id);
  const specs = productRepo.findProductSpecs(product.id);
  const related = productRepo.findRelatedProducts(product.id, product.category_id);

  return { ...product, images, specs, related };
}

export function searchProductsFts(query: string, limit?: number) {
  if (!query || query.length < 2) throw createError('Query must be at least 2 characters', 400);
  return productRepo.searchProducts(query, limit);
}

export function getRelatedProducts(productId: string) {
  const product = productRepo.findProductById(productId);
  if (!product) throw createError('Product not found', 404);
  return productRepo.findRelatedProducts(productId, product.category_id);
}

export function createProduct(data: Partial<Product>) {
  return productRepo.createProduct(data);
}

export function updateProduct(id: string, data: Partial<Product>) {
  const existing = productRepo.findProductById(id);
  if (!existing) throw createError('Product not found', 404);
  return productRepo.updateProduct(id, data);
}

export function deleteProduct(id: string) {
  const existing = productRepo.findProductById(id);
  if (!existing) throw createError('Product not found', 404);
  productRepo.deleteProduct(id);
}
