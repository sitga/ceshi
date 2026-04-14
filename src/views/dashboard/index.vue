<template>
  <div class="dashboard-container">
    <el-row :gutter="20" class="mb-6">
      <el-col :span="6" v-for="item in cards" :key="item.title">
        <div class="stat-card p-6 bg-white rounded-lg shadow-sm">
          <div class="flex-between">
            <div>
              <p class="text-gray-500 text-sm">{{ item.title }}</p>
              <p class="text-3xl font-bold mt-2" :class="item.color">
                {{ item.value }}
              </p>
            </div>
            <el-icon :class="['text-4xl', item.iconBg]" size="40">
              <component :is="item.icon" />
            </el-icon>
          </div>
          <div class="mt-4 text-sm">
            <span class="text-green-500">↑ 12%</span>
            <span class="text-gray-400 ml-2">较上周</span>
          </div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20">
      <el-col :span="12">
        <div class="chart-card bg-white rounded-lg shadow-sm p-6">
          <h3 class="font-bold text-lg mb-4">访问趋势</h3>
          <div class="h-64 flex-center text-gray-400">
            <el-icon size="80"><DataLine /></el-icon>
            <p class="mt-4">图表区域 - 可接入 ECharts</p>
          </div>
        </div>
      </el-col>
      <el-col :span="12">
        <div class="chart-card bg-white rounded-lg shadow-sm p-6">
          <h3 class="font-bold text-lg mb-4">销售分布</h3>
          <div class="h-64 flex-center text-gray-400">
            <el-icon size="80"><PieChart /></el-icon>
            <p class="mt-4">图表区域 - 可接入 ECharts</p>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { getStatistics } from '@/api/dashboard'

const statistics = ref({
  userCount: 0,
  orderCount: 0,
  salesAmount: 0,
  visitCount: 0
})

onMounted(async () => {
  const res = await getStatistics()
  Object.assign(statistics.value, res)
})

const cards = computed(() => [
  { title: '用户总数', value: statistics.value.userCount.toLocaleString(), icon: 'User', color: 'text-blue-500', iconBg: 'text-blue-500' },
  { title: '订单总数', value: statistics.value.orderCount.toLocaleString(), icon: 'Document', color: 'text-green-500', iconBg: 'text-green-500' },
  { title: '销售金额', value: '¥' + statistics.value.salesAmount.toLocaleString(), icon: 'Goods', color: 'text-orange-500', iconBg: 'text-orange-500' },
  { title: '访问次数', value: statistics.value.visitCount.toLocaleString(), icon: 'View', color: 'text-purple-500', iconBg: 'text-purple-500' }
])
</script>

<style scoped>
.stat-card {
  transition: all 0.3s;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
  }
}
</style>
