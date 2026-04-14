import { defineStore } from 'pinia'
import type { TabItem } from '@/types'

interface TabsState {
  tabs: TabItem[]
  activeTab: string
}

export const useTabsStore = defineStore('tabs', {
  state: (): TabsState => ({
    tabs: [{ path: '/dashboard', title: '首页', closable: false }],
    activeTab: '/dashboard'
  }),

  actions: {
    setActiveTab(path: string) {
      this.activeTab = path
    },

    addTab(tab: TabItem) {
      const exists = this.tabs.find(t => t.path === tab.path)
      if (!exists) {
        this.tabs.push(tab)
      }
      this.activeTab = tab.path
    },

    removeTab(path: string) {
      const index = this.tabs.findIndex(t => t.path === path)
      if (index > -1) {
        this.tabs.splice(index, 1)
        if (this.activeTab === path) {
          this.activeTab = this.tabs[index - 1]?.path || this.tabs[0]?.path
        }
      }
    },

    closeOtherTabs(path: string) {
      this.tabs = this.tabs.filter(t => t.path === path || !t.closable)
      this.activeTab = path
    },

    closeAllTabs() {
      this.tabs = this.tabs.filter(t => !t.closable)
      this.activeTab = this.tabs[0]?.path
    }
  }
})
