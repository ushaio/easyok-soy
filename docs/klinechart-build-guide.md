# KLineChart v9 构建说明

本项目使用 KLineChart v9.8.10 源码进行构建，而非直接使用 npm 包。这样做的目的是为了：

1. 保持对源码的完全控制
2. 支持必要的定制化修改
3. 确保版本稳定性

## 目录结构

```
├── src/components/klinecharts-v9/          # 构建后的KLineChart文件（项目使用）
│   ├── index.ts                            # TypeScript入口文件
│   ├── index.esm.js                       # ESM模块文件
│   ├── index.cjs                          # CommonJS模块文件
│   ├── index.d.ts                         # TypeScript类型定义
│   └── umd/                               # UMD格式文件
├── scripts/build-klinecharts.js           # 构建脚本
└── KLineChart-9.8.10-source-backup/       # 源码备份目录（需要时手动创建）
```

## 快速开始

### 在项目中使用

```typescript
// 导入所需的API
import { init, dispose, version } from '@/components/klinecharts-v9'

// 初始化图表
const chart = init('chart-container')

// 加载数据
chart.applyNewData([
  { close: 4976.16, high: 4977.99, low: 4970.12, open: 4972.89, timestamp: 1587660000000, volume: 204 },
  // ... more data
])

// 组件卸载时清理
dispose('chart-container')
```

### Vue 3 组件示例

```vue
<script lang="ts" setup>
import { onMounted, onUnmounted } from 'vue'
import { dispose, init, version } from '@/components/klinecharts-v9'

onMounted(() => {
  console.log('KLineChart版本:', version())
  const chart = init('chart')
  chart?.applyNewData(/* 你的K线数据 */)
})

onUnmounted(() => {
  dispose('chart')
})
</script>

<template>
  <div id="chart" style="width: 600px; height: 400px;" />
</template>
```

## 构建流程

### 前置条件

1. 确保源码存在于 `KLineChart-9.8.10-source-backup/` 目录
2. 安装了 Node.js 和 npm

### 构建命令

```bash
# 执行构建
node scripts/build-klinecharts.js

# 或者添加到 package.json scripts 中
npm run build:klinecharts
```

### 构建步骤详解

1. **检查源码**: 验证 `KLineChart-9.8.10-source-backup/` 目录是否存在
2. **复制源码**: 将源码复制到临时构建目录
3. **安装依赖**: 在临时目录中执行 `npm install`
4. **执行构建**: 运行 `npm run build` 生成 ESM/CJS/UMD 格式文件
5. **复制结果**: 将构建结果复制到 `src/components/klinecharts-v9/`
6. **清理临时文件**: 删除临时构建目录

## 重要说明

### 为什么要构建？

KLineChart 的 TypeScript 源码不能直接在浏览器中运行，因为：

1. **类型注解**: 浏览器不理解 TypeScript 语法
2. **模块导入**: 源码使用相对路径导入，需要模块打包
3. **版本占位符**: 源码中的 `__VERSION__` 等占位符需要构建时替换
4. **Canvas 优化**: 构建过程包含 Canvas 相关的优化

### 文件说明

- `index.esm.js`: ES模块格式，推荐在Vue/React等现代框架中使用
- `index.cjs`: CommonJS格式，用于Node.js环境
- `umd/klinecharts.min.js`: UMD格式，可直接在HTML中通过script标签使用
- `index.d.ts`: TypeScript类型定义文件

### 修改源码后如何更新

1. 在 `KLineChart-9.8.10-source-backup/` 中修改源码
2. 运行构建脚本: `node scripts/build-klinecharts.js`
3. 构建完成后，项目将自动使用更新后的代码

## 故障排除

### 构建失败

1. 检查Node.js版本（推荐 >= 14）
2. 清理 node_modules 后重新安装
3. 检查源码目录是否完整

### 运行时错误

1. 确保容器元素存在
2. 检查数据格式是否正确
3. 确认在组件卸载时调用了 `dispose()`

### 类型错误

1. 确保 `index.d.ts` 文件存在
2. 检查 TypeScript 配置
3. 重启 TypeScript 服务

## 版本信息

- KLineChart: v9.8.10
- 构建日期: 动态生成
- 支持格式: ESM, CJS, UMD
- TypeScript: 完整类型支持