# CLAUDE.md

本文件为 Claude Code (claude.ai/code) 在此代码库中工作时提供指导。

## 项目概述

EasyOK 是一个现代化的加密货币交易和资金管理系统，基于 RuoYi-Vue-Plus 后端和 Soybean Admin 前端构建。这是一个多租户 SaaS 应用程序，集成了多个加密货币交易所（OKX、币安、火币）进行实时市场数据、交易和投资组合管理。

## 开发命令

**环境要求：**
- Node.js >= 20.19.0  
- pnpm >= 10.5.0（必须使用，不支持 npm）

**核心命令：**
```bash
# 开发
pnpm dev              # 启动开发服务器（端口 9527）
pnpm dev:test         # 测试环境启动
pnpm dev:prod         # 生产环境启动

# 构建
pnpm build            # 生产构建
pnpm build:dev        # 开发构建  
pnpm build:test       # 测试环境构建

# 代码质量
pnpm lint             # ESLint 检查和自动修复
pnpm typecheck        # TypeScript 类型检查

# 其他
pnpm gen-route        # 根据文件结构生成路由
pnpm preview          # 预览构建后的应用（端口 9725）
pnpm commit           # 规范化提交助手
pnpm commit:zh        # 中文提交助手
```

## 架构概览

### Monorepo 结构
使用 pnpm workspaces，包含以下 `/packages/` 包：
- `@sa/axios` - HTTP 客户端实现
- `@sa/hooks` - 可复用的 Vue 组合函数  
- `@sa/materials` - UI 组件和素材
- `@sa/utils` - 实用工具函数
- `@sa/scripts` - 构建和开发脚本

### 前端架构
- **框架**：Vue 3.5 + TypeScript 5.8 + Vite 7.0
- **UI**：Naive UI 2.42 + 自定义主题系统
- **状态管理**：Pinia stores 位于 `src/store/modules/`
- **路由**：Vue Router + 自动路由生成
- **样式**：UnoCSS + SCSS + 设计令牌系统
- **图标**：Unplugin Icons + 自定义 SVG 图标系统

### 核心业务模块

**交易所集成** (`src/service/api/exchange/`)：
- 多交易所支持（OKX、币安、火币）
- 实时 WebSocket 市场数据连接
- 交易工具管理
- 持仓和投资组合跟踪

**WebSocket 管理** (`src/utils/okxWebSocketManager.ts`)：
- 集中式 WebSocket 连接管理器
- 多种连接类型：`public`、`private`、`business`
- 自动重连和订阅管理
- 基于组件的订阅跟踪

**K线图表** (`src/components/KLineChart/`)：
- 基于 klinecharts 10.0.0-alpha8 构建
- 实时数据流集成
- 可配置主题和周期
- 通过 Pinia store 持久化状态

**告警系统** (`src/service/api/alert/`)：
- 价格和资产告警
- 历史告警跟踪
- 多资产监控

### 状态管理模式

Pinia stores 遵循一致的模式：
- `app` - 应用全局设置
- `auth` - 认证和用户数据  
- `theme` - UI 主题和布局配置
- `kline` - K线图设置和状态
- `dict` - 数据字典缓存
- `notice` - 通知管理

### API 层架构

`src/service/api/` 中的 API 服务按领域组织：
- **System**：用户管理、角色、权限、租户
- **Exchange**：交易、工具、持仓、市场数据
- **Alert**：价格告警和监控
- **Monitor**：系统监控、日志、缓存
- **Admin**：管理功能

每个 API 模块导出类型化函数，返回与后端 RuoYi-Vue-Plus 系统兼容的正确类型响应。

### 组件架构

**布局系统** (`src/layouts/`)：
- 多种布局模式（垂直、水平、混合）
- 可配置的侧边栏、头部和标签组件
- 主题感知和持久化设置

**业务组件** (`src/components/`)：
- `KLineChart` - 高级交易图表组件
- `websocket-debug-panel` - WebSocket 连接调试
- 交易特定输入的自定义表单控件

### 开发模式

**WebSocket 使用**：
```typescript
import { subscribeOkxChannel, unsubscribeOkxByComponent } from '@/utils/okxWebSocketManager';

// 订阅市场数据
const subId = subscribeOkxChannel(
  { channel: 'candle1m', instId: 'BTC-USDT' },
  (data) => handleKlineData(data),
  'ComponentName'
);

// 组件卸载时清理
unsubscribeOkxByComponent('ComponentName');
```

**API 集成**：
```typescript
import { fetchExchangeInstruments } from '@/service/api';

const { data, loading, error } = useRequest(() => 
  fetchExchangeInstruments({ exchange: 'okx' })
);
```

**Store 使用**：
```typescript
import { useKLineStore } from '@/store/modules/kline';

const klineStore = useKLineStore();
klineStore.setSelectedPeriod('1h');
```

## 配置文件

- `vite.config.ts` - Vite 配置和代理设置
- `tsconfig.json` - TypeScript 配置  
- `uno.config.ts` - UnoCSS 配置
- `eslint.config.js` - ESLint 规则
- `pnpm-workspace.yaml` - Monorepo 工作空间定义

## 重要说明

- **强制使用 pnpm**：项目要求使用 pnpm 包管理器，不支持 npm
- **多租户**：系统支持 SaaS 多租户和租户隔离
- **交易所 API**：集成实时加密货币交易所 API，需要 API 密钥
- **实时数据**：大量使用 WebSocket 连接进行实时市场数据
- **代码生成**：后端包含 `docs/template/` 中的代码生成模板
- **权限系统**：基于角色的访问控制和细粒度权限