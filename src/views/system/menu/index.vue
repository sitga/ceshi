<template>
  <div class="menu-container">
    <div class="flex-between mb-4">
      <div></div>
      <el-button type="primary" @click="dialogVisible = true">
        <el-icon><Plus /></el-icon>新增菜单
      </el-button>
    </div>

    <el-table :data="menuList" border stripe row-key="id" :tree-props="{ children: 'children' }">
      <el-table-column prop="name" label="菜单名称" min-width="200" />
      <el-table-column prop="icon" label="图标" width="100" align="center">
        <template #default="{ row }">
          <el-icon v-if="row.icon"><component :is="row.icon" /></el-icon>
        </template>
      </el-table-column>
      <el-table-column prop="path" label="路由路径" />
      <el-table-column label="操作" width="200" align="center">
        <el-button link type="primary" size="small">编辑</el-button>
        <el-button link type="danger" size="small">删除</el-button>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" title="新增菜单" width="500px">
      <el-form label-width="80px">
        <el-form-item label="上级菜单">
          <el-select placeholder="请选择上级菜单" class="w-full">
            <el-option label="顶级菜单" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item label="菜单名称">
          <el-input placeholder="请输入菜单名称" />
        </el-form-item>
        <el-form-item label="路由路径">
          <el-input placeholder="请输入路由路径" />
        </el-form-item>
        <el-form-item label="图标">
          <el-input placeholder="请输入图标名" />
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
import { getMenuList } from '@/api/menu'

interface MenuItem {
  id: number
  name: string
  path: string
  icon: string
  parentId: number
  children?: MenuItem[]
}

const menuList = ref<MenuItem[]>([])
const dialogVisible = ref(false)

const buildTree = (data: MenuItem[]): MenuItem[] => {
  const map: Record<number, MenuItem> = {}
  const tree: MenuItem[] = []
  data.forEach(item => (map[item.id] = { ...item, children: [] }))
  data.forEach(item => {
    if (item.parentId === 0) {
      tree.push(map[item.id])
    } else if (map[item.parentId]) {
      map[item.parentId].children!.push(map[item.id])
    }
  })
  return tree
}

onMounted(async () => {
  const res = await getMenuList()
  menuList.value = buildTree(res)
})
</script>
