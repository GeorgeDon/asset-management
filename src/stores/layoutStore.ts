import { create } from 'zustand'

interface LayoutState {
  siderCollapsed: boolean
  selectedKeys: string[]
  openKeys: string[]
  toggleSider: () => void
  setSiderCollapsed: (collapsed: boolean) => void
  setSelectedKeys: (keys: string[]) => void
  setOpenKeys: (keys: string[]) => void
}

export const useLayoutStore = create<LayoutState>((set) => ({
  siderCollapsed: false,
  selectedKeys: [],
  openKeys: ['assets'],

  toggleSider: () =>
    set((state) => ({ siderCollapsed: !state.siderCollapsed })),

  setSiderCollapsed: (collapsed) => set({ siderCollapsed: collapsed }),

  setSelectedKeys: (keys) => set({ selectedKeys: keys }),

  setOpenKeys: (keys) => set({ openKeys: keys }),
}))
