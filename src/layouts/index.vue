<template>
  <div class="layout-container flex h-full">
    <Sidebar class="layout-sidebar transition-all duration-300" :class="{ collapse: settingsStore.sidebarCollapse }" />
    <div class="layout-main flex-1 flex flex-col overflow-hidden">
      <Header class="layout-header" />
      <Tabs class="layout-tabs" />
      <main class="layout-content flex-1 overflow-auto p-4 bg-gray-50">
        <router-view v-slot="{ Component }">
          <transition name="fade-transform" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
      <footer class="layout-footer h-10 flex-center text-gray-500 text-sm border-t">
        <span>Copyright © 2024 企业后台管理系统 All Rights Reserved</span>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useSettingsStore } from '@/store'
import Sidebar from './Sidebar.vue'
import Header from './Header.vue'
import Tabs from './Tabs.vue'

const settingsStore = useSettingsStore()
</script>

<style scoped lang="scss">
.layout-container {
  .layout-sidebar {
    width: $sidebar-width;
    background: $menu-bg;

    &.collapse {
      width: $sidebar-collapse-width;
    }
  }

  .layout-main {
    .layout-header {
      height: $header-height;
    }

    .layout-tabs {
      height: $tabs-height;
    }
  }
}

.fade-transform-enter-active,
.fade-transform-leave-active {
  transition: all 0.3s;
}

.fade-transform-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}

.fade-transform-leave-to {
  opacity: 0;
  transform: translateX(20px);
}
</style>
