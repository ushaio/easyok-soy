# VWAP 指标注册问题修复报告

## 问题描述

用户在使用自定义 VWAP 指标时报错：`chart.registerIndicator is not a function`

## 问题分析

1. **错误原因**：`registerIndicator` 不是 chart 实例的方法，而是一个全局函数
2. **导入缺失**：用户没有从 `@/components/klinechart-source` 导入 `registerIndicator` 函数
3. **调用方式错误**：使用了 `chart.registerIndicator(vwap)` 而不是 `registerIndicator(vwap)`

## 修复方案

### 1. 修复导入语句

**文件**: `src/views/demo/klinechartsource/index.vue` (第238行)

**修改前**:
```typescript
import { init, dispose, version, getSupportedIndicators } from '@/components/klinechart-source';
```

**修改后**:
```typescript
import { init, dispose, version, getSupportedIndicators, registerIndicator } from '@/components/klinechart-source';
```

### 2. 修复注册调用

**文件**: `src/views/demo/klinechartsource/index.vue` (第383行)

**修改前**:
```typescript
chart.registerIndicator(vwap);
```

**修改后**:
```typescript
registerIndicator(vwap);
```

### 3. 修复文档示例

**文件**: `src/views/demo/klinechartsource/VWAP自定义指标说明.md`

- 修复了文档中错误的注册示例
- 添加了正确的导入说明

## KLineChart 指标注册的正确方式

### 导入方式
```typescript
import { registerIndicator } from '@/components/klinechart-source';
import customIndicator from './path/to/indicator';
```

### 注册方式
```typescript
// 全局函数调用，不是实例方法
registerIndicator(customIndicator);
```

### 时机要求
- 必须在创建图表实例之前注册
- 一次注册，全局可用

## 相关文件修改清单

1. `src/views/demo/klinechartsource/index.vue`
   - 添加 `registerIndicator` 导入
   - 修复注册调用方式

2. `src/views/demo/klinechartsource/VWAP自定义指标说明.md`
   - 添加导入说明
   - 修复注册示例

## 验证方法

1. 启动开发服务器：`pnpm dev`
2. 访问 KLineChart 源码版本测试页面
3. 点击"初始化图表"按钮
4. 检查控制台是否有 "✅ 已注册自定义指标 VWAP" 消息
5. 在指标选择中验证 VWAP 选项是否可用

## 技术要点

- `registerIndicator` 是全局函数，用于向 KLineChart 系统注册自定义指标
- 注册后的指标可以通过 `chart.createIndicator('VWAP')` 创建
- 所有指标注册都存储在全局的 `indicators` 对象中
- 指标必须符合 `IndicatorTemplate` 接口规范

## 修复状态

✅ **已完成** - VWAP 指标注册问题已修复，可以正常使用自定义指标功能。