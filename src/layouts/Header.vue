<template>
  <div class="header-container wh-full flex-between px-4 border-b bg-white">
    <div class="header-left flex-center">
      <el-icon class="fold-icon cursor-pointer" @click="toggleSidebar">
        <Fold v-if="!settingsStore.sidebarCollapse" />
        <Expand v-else />
      </el-icon>
      <el-breadcrumb separator="/" class="ml-4">
        <el-breadcrumb-item :to="{ path: '/dashboard' }">首页</el-breadcrumb-item>
        <el-breadcrumb-item v-if="matched.length > 1">
          {{ matched[matched.length - 1].meta.title }}
        </el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <div class="header-right flex-center">
      <el-dropdown trigger="click">
        <el-icon class="setting-icon cursor-pointer mr-4"><Setting /></el-icon>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="toggleTheme">
              {{ settingsStore.theme === 'light' ? '深色模式' : '浅色模式' }}
            </el-dropdown-item>
            <el-dropdown-item divided>
              <el-select v-model="size" @change="changeSize" style="width: 100px" size="small">
                <el-option label="小" value="small" />
                <el-option label="默认" value="default" />
                <el-option label="大" value="large" />
              </el-select>
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>

      <el-dropdown trigger="click">
        <div class="user-info flex-center">
          <el-avatar :size="28" class="mr-2">
            <img src="https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png" />
          </el-avatar>
          <span>{{ userStore.userInfo?.nickname || '管理员' }}</span>
          <el-icon class="ml-1"><ArrowDown /></el-icon>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item>个人中心</el-dropdown-item>
            <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUserStore, useSettingsStore } from '@/store'
import { ElMessageBox } from 'element-plus'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const settingsStore = useSettingsStore()

const matched = computed(() => route.matched.filter(r => r.meta.title))
const size = computed(() => settingsStore.size)

const toggleSidebar = () => {
  settingsStore.updateSettings({ sidebarCollapse: !settingsStore.sidebarCollapse })
}

const toggleTheme = () => {
  settingsStore.updateSettings({ theme: settingsStore.theme === 'light' ? 'dark' : 'light' })
}

const changeSize = (val: 'small' | 'default' | 'large') => {
  settingsStore.updateSettings({ size: val })
}

const handleLogout = () => {
  ElMessageBox.confirm('确定要退出登录吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    userStore.logout()
    router.push('/login')
    ElMessage.success('退出成功')
  })
}
</script>

<style scoped>
.fold-icon {
  font-size: 20px;
}

.setting-icon {
  font-size: 18px;
}

.user-info {
  cursor: pointer;
}
</style>
