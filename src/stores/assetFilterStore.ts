import { create } from 'zustand'
import type { AssetFilters, SortConfig } from '../types'

interface AssetFilterState {
  filters: AssetFilters
  sortConfig: SortConfig
  page: number
  pageSize: number
  setFilters: (filters: Partial<AssetFilters>) => void
  resetFilters: () => void
  setSortConfig: (config: SortConfig) => void
  setPage: (page: number) => void
  setPageSize: (pageSize: number) => void
}

const defaultFilters: AssetFilters = {
  search: '',
  type: [],
  status: [],
  categoryId: undefined,
  locationId: undefined,
  assignedTo: undefined,
  dateRange: undefined,
}

const defaultSortConfig: SortConfig = {
  field: 'updatedAt',
  order: 'descend',
}

export const useAssetFilterStore = create<AssetFilterState>((set) => ({
  filters: defaultFilters,
  sortConfig: defaultSortConfig,
  page: 1,
  pageSize: 20,

  setFilters: (newFilters) =>
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
      page: 1,
    })),

  resetFilters: () =>
    set({
      filters: defaultFilters,
      page: 1,
    }),

  setSortConfig: (config) => set({ sortConfig: config }),

  setPage: (page) => set({ page }),

  setPageSize: (pageSize) => set({ pageSize, page: 1 }),
}))
