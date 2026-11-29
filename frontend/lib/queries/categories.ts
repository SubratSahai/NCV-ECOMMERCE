import { useQuery } from '@tanstack/react-query'
import api from '@/lib/api'
import type { Category, Brand, ApiResponse } from '@/types'

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<Category[]>>('/categories')
      return data.data
    },
    staleTime: 1000 * 60 * 10, // 10 mins
  })
}

export function useCategory(slug: string) {
  return useQuery({
    queryKey: ['categories', slug],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<Category>>(`/categories/${slug}`)
      return data.data
    },
    enabled: !!slug,
  })
}

export function useBrands() {
  return useQuery({
    queryKey: ['brands'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<Brand[]>>('/brands')
      return data.data
    },
    staleTime: 1000 * 60 * 10,
  })
}

export function useBrand(slug: string) {
  return useQuery({
    queryKey: ['brands', slug],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<Brand>>(`/brands/${slug}`)
      return data.data
    },
    enabled: !!slug,
  })
}
