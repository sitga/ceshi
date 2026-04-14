# 测试执行指南

## 测试流程

### 1. 安装依赖

```bash
# 安装所有依赖（包含测试依赖）
npm install

# 或单独安装测试依赖
npm install -D vitest @vue/test-utils jsdom @vitest/coverage-v8
```

### 2. 测试脚本

| 命令 | 说明 |
|------|------|
| `npm run test` | 运行所有测试（一次性） |
| `npm run test:watch` | 监听模式运行测试（开发时使用） |
| `npm run test:coverage` | 运行测试并生成覆盖率报告 |
| `npm run test:ui` | 打开Vitest UI界面 |

### 3. 测试分类执行

```bash
# 只运行工程规范测试
npx vitest run tests/engineering

# 只运行兼容性测试
npx vitest run tests/compatibility

# 只运行性能测试
npx vitest run tests/performance

# 只运行类型检查
npx vitest run tests/types

# 只运行工具函数测试
npx vitest run tests/utils
```

### 4. 测试文件结构

```
tests/
├── setup.ts                    # 测试环境配置
├── engineering/
│   └── build.test.ts          # 工程规范测试
├── compatibility/
│   └── responsive.test.ts     # 兼容性测试
├── performance/
│   ├── loading.test.ts        # 加载性能测试
│   └── rendering.test.ts      # 渲染性能测试
├── types/
│   └── type-check.test.ts     # 类型检查测试
└── utils/
    └── optimize.test.ts       # 工具函数测试
```

### 5. 测试覆盖范围

#### 5.1 工程规范测试

- ✅ TypeScript配置检查
- ✅ 环境变量配置检查
- ✅ Vite配置检查
- ✅ ESLint与Prettier配置检查
- ✅ UnoCSS配置检查
- ✅ 目录结构检查
- ✅ 自动导入声明文件检查

#### 5.2 兼容性测试

- ✅ 布局组件响应式检查
- ✅ SCSS变量与响应式设计
- ✅ UnoCSS响应式工具类检查
- ✅ Element Plus组件响应式
- ✅ 浏览器兼容性检查
- ✅ 移动端适配检查

#### 5.3 性能测试

- ✅ 路由懒加载检查
- ✅ 资源优化检查
- ✅ 代码分割检查
- ✅ 状态管理优化检查
- ✅ 组件自动导入检查
- ✅ CSS优化检查
- ✅ 网络请求优化检查

#### 5.4 渲染性能测试

- ✅ 表格分页优化检查
- ✅ 组件优化检查
- ✅ 过渡动画优化检查
- ✅ 事件处理优化检查
- ✅ 内存管理检查
- ✅ 图片资源优化检查
- ✅ 大数据处理建议检查

### 6. 测试结果解读

```
✅ 通过 - 符合预期
❌ 失败 - 需要修复
⏭️ 跳过 - 暂不需要测试
```

### 7. 常见问题

#### 7.1 测试依赖未找到

```bash
# 确保安装了所有依赖
npm install

# 如果仍然报错，删除node_modules重新安装
rm -rf node_modules
npm install
```

#### 7.2 路径别名解析失败

检查 `vitest.config.ts` 中的resolve.alias配置：

```typescript
resolve: {
  alias: {
    '@': resolve(__dirname, 'src'),
  },
}
```

#### 7.3 覆盖率报告生成失败

确保安装了覆盖率插件：

```bash
npm install -D @vitest/coverage-v8
```

### 8. CI/CD集成

```yaml
# .github/workflows/test.yml
name: Test

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run test
      - run: npm run test:coverage
```

### 9. 编写新测试

```typescript
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import MyComponent from '@/components/MyComponent.vue'

describe('MyComponent', () => {
  it('应该正确渲染', () => {
    const wrapper = mount(MyComponent)
    expect(wrapper.exists()).toBe(true)
  })
})
```

### 10. 测试报告

测试完成后查看：

- 终端输出：测试结果摘要
- `coverage/` 目录：HTML覆盖率报告
- `test-report.md`：完整测试分析报告

---

## 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 运行所有测试
npm run test

# 3. 查看覆盖率报告
npm run test:coverage
```
