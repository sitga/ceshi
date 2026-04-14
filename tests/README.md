# 测试工程说明

## 测试体系概览

本测试工程专注于 **工程质量**、**多端兼容性**、**页面性能** 三个维度，不验证业务功能逻辑。

```
tests/
├── quality/              # 工程质量测试
│   ├── project-standards.test.ts      # 目录规范、类型规范、配置检查
│   └── build-validation.test.ts       # TS类型校验、构建验证、路径别名
├── performance/          # 性能体验测试
│   ├── page-load.test.ts              # 构建分析、资源优化、组件性能
│   └── rendering-memory.spec.ts       # 大数据渲染、内存占用、FPS
└── e2e/                  # 多端兼容测试
    ├── responsive-layout.spec.ts      # 响应式布局、多分辨率适配
    └── browser-compatibility.spec.ts  # 浏览器兼容性、ES6+特性支持
```

---

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 安装 Playwright 浏览器

```bash
npx playwright install chromium firefox msedge
```

### 3. 运行测试

```bash
# 工程质量测试（推荐首次运行）
npm run test:quality

# 性能分析测试
npm run test:performance

# E2E 多端兼容性测试（需要启动开发服务）
npm run test:e2e

# 运行所有测试
npm run test:all
```

---

## 测试命令详解

| 命令 | 说明 | 耗时 | 建议执行时机 |
|-----|------|------|-----------|
| `npm run type:check` | TypeScript 类型校验 | 快 | 代码提交前 |
| `npm run test:quality` | 工程规范全面检查 | 中 | 每日构建 |
| `npm run test:performance` | 性能静态分析 | 快 | 代码合并前 |
| `npm run test:e2e` | 浏览器兼容性测试 | 慢 | 版本发布前 |
| `npm run test:ui` | 可视化测试界面 | - | 调试时 |
| `npm run test:coverage` | 测试覆盖率报告 | 中 | 周度构建 |

---

## 测试维度说明

### 🎯 1. 工程质量测试

**核心目标：保障代码库可维护性**

| 测试项 | 检查内容 | 验收标准 |
|-------|---------|---------|
| 目录结构规范 | API/Layouts/Store/Views 等目录存在性 | 核心目录 100% 存在 |
| 文件命名规范 | PascalCase 组件、kebab-case 工具 | 统一命名风格 |
| TS类型校验 | 全局类型、API 类型定义完整性 | 无 any 类型溢出 |
| 路径别名验证 | `@/` 别名导入的可解析性 | 无无效引用 |
| 环境变量配置 | 开发/生产环境变量完整性 | 必要配置无缺失 |
| 依赖完整性 | package.json 依赖一致性 | 无缺失/冗余依赖 |

### 🖥️ 2. 多端兼容性测试

**核心目标：确保跨端体验一致性**

| 测试项 | 覆盖范围 | 验证点 |
|-------|---------|-------|
| 分辨率适配 | 1920/1366/1024/768px | 侧边栏、头部、内容区布局 |
| 主流浏览器 | Chrome/Firefox/Edge | 组件渲染、交互响应 |
| CSS兼容性 | Flex/Grid/Variables/Transform | 样式一致性 |
| ES6+特性 | Promise/Async/Await/Class | 语法支持完整 |
| Web API | Storage/Fetch/Canvas | API 可用性 |

### ⚡ 3. 性能体验测试

**核心目标：识别并消除性能瓶颈**

| 测试项 | 测试指标 | 目标阈值 |
|-------|---------|---------|
| 首屏加载 | First Paint / FCP / TTI | FCP < 2s |
| 路由切换 | 页面间跳转耗时 | 平均 < 500ms |
| 大数据渲染 | 100/500/1000条数据生成 | 线性耗时 |
| 内存占用 | 路由切换前后内存增长 | 增长 < 50MB |
| 滚动流畅度 | 长列表滚动 FPS | 保持 > 45FPS |
| 资源优化 | 图片大小、代码分包 | 单包 < 500KB |
| 组件优化 | v-memo/v-once/shallowRef 使用 | 推荐使用优化指令 |

---

## Playwright 高级用法

### 测试指定浏览器

```bash
# 仅测试 Chrome
npm run test:e2e -- --project=chromium

# 仅测试 Firefox
npm run test:e2e -- --project=firefox

# 测试特定分辨率
npm run test:e2e -- --project=desktop-1080p
```

### 生成测试报告

```bash
npm run test:e2e:report
```

### 调试模式

```bash
npm run test:e2e:ui
```

---

## 问题排查

### 类型检查失败

```bash
# 详细输出
npx vue-tsc --noEmit --pretty
```

### Playwright 浏览器安装失败

```bash
# 手动安装
npx playwright install --force
```

### 测试快照更新

```bash
npm run test:e2e -- --update-snapshots
```

---

## 持续集成配置

建议在 CI 中配置流水线：

```yaml
# 提交代码时：
- npm run lint
- npm run type:check
- npm run test:quality

# 合并代码时：
- npm run test:performance
- npm run build

# 发布前：
- npm run test:e2e
```

---

## 最佳实践

1. **每日运行质量测试** - 及早发现规范问题
2. **每周进行性能扫描** - 防止性能退化
3. **版本发布前全量 E2E 测试** - 确保兼容性
4. **测试失败不阻塞开发** - 问题记录跟踪逐步解决
