<template>
  <div class="role-container">
    <div class="flex-between mb-4">
      <div></div>
      <el-button type="primary" @click="dialogVisible = true">
        <el-icon><Plus /></el-icon>新增角色
      </el-button>
    </div>

    <el-table :data="roleList" border stripe>
      <el-table-column prop="id" label="ID" width="80" align="center" />
      <el-table-column prop="name" label="角色标识" width="150" />
      <el-table-column prop="label" label="角色名称" width="150" />
      <el-table-column prop="description" label="描述" />
      <el-table-column prop="status" label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'danger'">
            {{ row.status === 1 ? '启用' : '禁用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="创建时间" width="180" />
      <el-table-column label="操作" width="200" align="center">
        <el-button link type="primary" size="small">编辑</el-button>
        <el-button link type="success" size="small">权限</el-button>
        <el-button link type="danger" size="small">删除</el-button>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" title="新增角色" width="500px">
      <el-form label-width="80px">
        <el-form-item label="角色标识">
          <el-input placeholder="请输入角色标识" />
        </el-form-item>
        <el-form-item label="角色名称">
          <el-input placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input type="textarea" :rows="3" placeholder="请输入描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { getRoleList } from '@/api/role'

const roleList = ref<any[]>([])
const dialogVisible = ref(false)

onMounted(async () => {
  const res = await getRoleList()
  roleList.value = res.list
})
</script>
