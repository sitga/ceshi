import { config } from '@vue/test-utils'
import { ref, reactive, computed, onMounted, onBeforeMount, onBeforeUnmount, onUnmounted, watch, nextTick } from 'vue'
import { useRoute, useRouter, onBeforeRouteUpdate } from 'vue-router'
import ElementPlus from 'element-plus'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

// 全局提供 Vue API
config.global.provide = {
  ...config.global.provide
}

// 全局挂载 Vue API
config.global.mocks = {
  $route: {
    path: '/dashboard',
    meta: { title: '首页' }
  },
  $router: {
    push: () => Promise.resolve(),
    replace: () => Promise.resolve()
  }
}

// 全局插件
config.global.plugins = [ElementPlus]

// 全局组件
Object.entries(ElementPlusIconsVue).forEach(([name, component]) => {
  config.global.components[name] = component
})

// 全局 stubs
config.global.stubs = {
  'router-link': true,
  'router-view': true
}
