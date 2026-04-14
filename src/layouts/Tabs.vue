<template>
  <div class="tabs-container wh-full flex items-center px-2 border-b bg-white">
    <div v-for="tab in tabsStore.tabs" :key="tab.path"
      class="tab-item flex-center mr-2 px-3 rounded cursor-pointer transition-all"
      :class="{ active: tabsStore.activeTab === tab.path }"
      @click="handleTabClick(tab)"
    >
      <span class="text-sm">{{ tab.title }}</span>
      <el-icon v-if="tab.closable !== false" class="ml-1 close-icon" @click.stop="handleClose(tab.path)">
        <Close />
      </el-icon>
    </div>
    <div class="tabs-action ml-auto">
      <el-dropdown trigger="click">
        <el-icon class="cursor-pointer"><Operation /></el-icon>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="handleCloseOther">关闭其他</el-dropdown-item>
            <el-dropdown-item @click="handleCloseAll">关闭全部</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useTabsStore } from '@/store'
import { useRoute, onBeforeRouteUpdate } from 'vue-router'

const router = useRouter()
const route = useRoute()
const tabsStore = useTabsStore()

onBeforeRouteUpdate((to) => {
  if (to.meta.title) {
    tabsStore.addTab({
      path: to.path,
      title: to.meta.title as string,
      closable: to.path !== '/dashboard'
    })
  }
})

onMounted(() => {
  if (route.meta.title && route.path !== '/dashboard') {
    tabsStore.addTab({
      path: route.path,
      title: route.meta.title as string,
      closable: true
    })
  }
})

const handleTabClick = (tab: any) => {
  router.push(tab.path)
}

const handleClose = (path: string) => {
  tabsStore.removeTab(path)
  router.push(tabsStore.activeTab)
}

const handleCloseOther = () => {
  tabsStore.closeOtherTabs(tabsStore.activeTab)
  router.push(tabsStore.activeTab)
}

const handleCloseAll = () => {
  tabsStore.closeAllTabs()
  router.push(tabsStore.activeTab)
}
</script>

<style scoped>
.tabs-container {
  .tab-item {
    height: 24px;
    background: #f5f7fa;
    border: 1px solid #e4e7ed;

    &.active {
      background: #409eff;
      color: white;
      border-color: #409eff;
    }

    .close-icon {
      font-size: 12px;

      &:hover {
        transform: scale(1.2);
      }
    }
  }
}
</style>
