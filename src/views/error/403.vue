<template>
  <div class="error-container wh-full flex-center flex-col">
    <h1 class="text-8xl font-bold text-gray-300">403</h1>
    <p class="text-xl text-gray-500 mt-4">抱歉，您没有权限访问该页面</p>
    <el-button type="primary" class="mt-8" @click="$router.push('/')">返回首页</el-button>
  </div>
</template>

<script setup lang="ts"></script>

<style scoped>
.error-container {
  background: #f5f7fa;
}
</style>
