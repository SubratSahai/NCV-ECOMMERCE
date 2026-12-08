import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/api'
import type {
  Product,
  ProductListItem,
  PaginatedResponse,
  ApiResponse,
  ProductFilters,
} from '@/types'
import { buildQueryString } from '@/lib/utils'

export const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (filters: ProductFilters) => [...productKeys.lists(), filters] as const,
  details: () => [...productKeys.all, 'detail'] as const,
  detail: (slug: string) => [...productKeys.details(), slug] as const,
  related: (id: number) => [...productKeys.all, 'related', id] as const,
  search: (q: string) => [...productKeys.all, 'search', q] as const,
}

export function useProducts(filters: ProductFilters = {}) {
  return useQuery({
    queryKey: productKeys.list(filters),
    queryFn: async () => {
      const qs = buildQueryString(filters as Record<string, unknown>)
      const { data } = await api.get<ApiResponse<PaginatedResponse<ProductListItem>>>(
        `/products?${qs}`
      )
      return data.data
    },
  })
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: productKeys.detail(slug),
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<Product>>(`/products/${slug}`)
      return data.data
    },
    enabled: !!slug,
  })
}

export function useRelatedProducts(productId: number) {
  return useQuery({
    queryKey: productKeys.related(productId),
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<ProductListItem[]>>(
        `/products/${productId}/related`
      )
      return data.data
    },
    enabled: !!productId,
  })
}

export function useSearchProducts(q: string) {
  return useQuery({
    queryKey: productKeys.search(q),
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<ProductListItem[]>>(
        `/search?q=${encodeURIComponent(q)}`
      )
      return data.data
    },
    enabled: q.length >= 2,
  })
}

export function useFeaturedProducts(tab: string) {
  return useQuery({
    queryKey: ['products', 'featured', tab],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<PaginatedResponse<ProductListItem>>>(
        `/products?${buildQueryString({ [tab]: true, limit: 8 })}`
      )
      return data.data?.data ?? []
    },
  })
}
