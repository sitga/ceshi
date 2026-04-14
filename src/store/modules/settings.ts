import { defineStore } from 'pinia'
import type { GlobalSettings } from '@/types'
import { getSettings, setSettings as saveSettings } from '@/utils/storage'

const defaultSettings: GlobalSettings = {
  theme: 'light',
  language: 'zh-CN',
  size: 'default',
  sidebarCollapse: false
}

export const useSettingsStore = defineStore('settings', {
  state: (): GlobalSettings => getSettings() || defaultSettings,

  actions: {
    updateSettings(settings: Partial<GlobalSettings>) {
      Object.assign(this, settings)
      saveSettings(this.$state)
    }
  }
})
