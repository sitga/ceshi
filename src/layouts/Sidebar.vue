<template>
  <div class="sidebar-container wh-full flex flex-col">
    <div class="sidebar-logo h-12 flex-center">
      <svg class="w-6 h-6 text-primary" viewBox="0 0 1024 1024">
        <path fill="currentColor" d="M944.8 715.2c-12.8-44-36-84.8-68-120.8 35.2-36 57.6-85.6 58.4-139.2 0.8-61.6-22.4-119.2-63.2-163.2-40.8-44-96-70.4-156.8-73.6-18.4-1.2-36.8 0.8-54.4 5.6-28 7.6-53.6 20.4-76 37.6-22.4-17.2-48-30-76-37.6-17.6-4.8-36-6.8-54.4-5.6-60.8 3.2-116 29.6-156.8 73.6-40.8 44-64 101.6-63.2 163.2 0.8 53.6 23.2 103.2 58.4 139.2-32 36-55.2 76.8-68 120.8-13.6 46.4-13.2 95.2 1.2 140.8 14.4 45.6 40 85.6 74.4 118.4 34.4 32.8 76.8 55.2 122.4 65.6 16.4 3.6 33.2 5.6 50.4 5.6 17.2 0 34-2 50.4-5.6 16.4-3.6 32-9.2 46.4-16.8 14.4-7.6 27.2-16.8 38.4-27.2 11.2 10.4 24 19.6 38.4 27.2 14.4 7.6 30 13.2 46.4 16.8 16.4 3.6 33.2 5.6 50.4 5.6 17.2 0 34-2 50.4-5.6 45.6-10.4 88-32.8 122.4-65.6 34.4-32.8 60-72.8 74.4-118.4 14.4-45.6 14.8-94.4 1.2-140.8z" />
      </svg>
      <h1 v-if="!settingsStore.sidebarCollapse" class="ml-2 text-white text-lg font-bold truncate">Admin Pro</h1>
    </div>
    <el-scrollbar class="flex-1">
      <el-menu
        :default-active="route.path"
        :collapse="settingsStore.sidebarCollapse"
        :unique-opened="true"
        background-color="#001529"
        text-color="#bfcbd9"
        active-text-color="#409eff"
        router
      >
        <template v-for="menu in permissionStore.menuList" :key="menu.path">
          <template v-if="!menu.children || menu.children.length === 0">
            <el-menu-item :index="menu.path">
              <el-icon><component :is="menu.icon" /></el-icon>
              <template #title>{{ menu.name }}</template>
            </el-menu-item>
          </template>
          <el-sub-menu v-else :index="menu.path">
            <template #title>
              <el-icon><component :is="menu.icon" /></el-icon>
              <span>{{ menu.name }}</span>
            </template>
            <el-menu-item v-for="child in menu.children" :key="child.path" :index="child.path">
              <el-icon><component :is="child.icon" /></el-icon>
              <template #title>{{ child.name }}</template>
            </el-menu-item>
          </el-sub-menu>
        </template>
      </el-menu>
    </el-scrollbar>
  </div>
</template>

<script setup lang="ts">
import { useSettingsStore, usePermissionStore } from '@/store'

const route = useRoute()
const settingsStore = useSettingsStore()
const permissionStore = usePermissionStore()
</script>

<style scoped lang="scss">
.sidebar-container {
  .sidebar-logo {
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  }

  :deep(.el-menu) {
    border-right: none;
  }
}
</style>
