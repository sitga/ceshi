<template>
  <el-config-provider :locale="zhCn" :size="settingsStore.size">
    <router-view />
  </el-config-provider>
</template>

<script setup lang="ts">
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import { useSettingsStore } from '@/store'

const settingsStore = useSettingsStore()
</script>

<style>
#app {
  width: 100%;
  height: 100%;
}
</style>
