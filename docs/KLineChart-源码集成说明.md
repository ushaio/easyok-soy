# KLineChart 源码版本集成说明

## 概述

本文档描述了如何将 KLineChart 源码版本集成到 EasyOK 项目中，实现从 npm 包版本到源码版本的迁移。

## 项目结构

```
src/
├── components/
│   ├── klinechart-source/           # KLineChart 官方源码
│   │   ├── Chart.ts                 # 主图表类
│   │   ├── Store.ts                 # 数据存储
│   │   ├── Options.ts               # 配置选项
│   │   ├── index.ts                 # 入口文件
│   │   ├── common/                  # 公共模块
│   │   ├── component/               # 组件模块
│   │   ├── extension/               # 扩展模块
│   │   ├── pane/                    # 面板模块
│   │   ├── view/                    # 视图模块
│   │   └── widget/                  # 组件模块
│   ├── klinechart-integrated/       # 集成适配层
│   │   ├── index.ts                 # 整合导出
│   │   └── KLineChartSource.vue     # Vue 组件适配器
│   └── myklinechart/                # 原有自定义组件
└── views/demo/klinechartsource/     # 测试页面
    ├── index.vue                    # 主测试页面
    └── simple.vue                   # 简化测试页面
```

## 核心 API 差异

### npm 包版本 vs 源码版本

| 功能 | npm 包版本 | 源码版本 |
|------|------------|----------|
| 初始化 | `klinecharts.init(container, options)` | `init(container, options)` |
| 数据加载 | `chart.applyNewData(data)` | `chart.setDataLoader(dataLoader)` |
| 销毁 | `klinecharts.dispose(chart)` | `dispose(container)` |

### 数据加载器接口

源码版本使用 DataLoader 模式：

```typescript
interface DataLoader {
  getBars: (params: DataLoaderGetBarsParams) => void | Promise<void>
  subscribeBar?: (params: DataLoaderSubscribeBarParams) => void
  unsubscribeBar?: (params: DataLoaderUnsubscribeBarParams) => void
}

interface DataLoaderGetBarsParams {
  type: DataLoadType                    // 'init' | 'forward' | 'backward' | 'update'
  timestamp: Nullable<number>
  symbol: SymbolInfo
  period: Period
  callback: (data: KLineData[], more?: DataLoadMore) => void
}
```

### 使用示例

```typescript
import { init, dispose } from '@/components/klinechart-source';

// 初始化图表
const chart = init(container, {
  locale: 'zh-CN',
  timezone: 'Asia/Shanghai'
});

// 创建数据加载器
const dataLoader = {
  getBars: (params) => {
    // 根据参数加载数据
    const data = loadKLineData(params);
    params.callback(data, false); // false 表示没有更多数据
  }
};

// 设置数据加载器
chart.setDataLoader(dataLoader);

// 销毁图表
dispose(container);
```

## 数据格式要求

```typescript
interface KLineData {
  timestamp: number        // 时间戳（毫秒）
  open: number            // 开盘价
  high: number            // 最高价
  low: number             // 最低价
  close: number           // 收盘价
  volume?: number         // 成交量（可选）
  turnover?: number       // 成交额（可选）
  [key: string]: unknown  // 其他自定义字段
}
```

## 配置选项

```typescript
interface Options {
  locale?: string                    // 语言设置
  timezone?: string                  // 时区设置
  styles?: DeepPartial<Styles>       // 样式配置
  thousandsSeparator?: ThousandsSeparator
  decimalFold?: DecimalFold
  formatter?: Partial<Formatter>
}
```

## 集成步骤

### 1. 源码复制
```bash
# 将 KLineChart/src 目录复制到项目中
cp -r KLineChart/src src/components/klinechart-source
```

### 2. 创建适配器组件

创建 Vue 组件适配器 (`KLineChartSource.vue`)，封装源码版本的初始化和数据加载逻辑。

### 3. 更新导入路径

```typescript
// 替换原有的 npm 包导入
// import klinecharts from 'klinecharts';

// 使用源码版本
import { init, dispose, version } from '@/components/klinechart-source';
```

### 4. 修改数据加载方式

```typescript
// 原有方式
// chart.applyNewData(data);

// 源码版本
const dataLoader = {
  getBars: (params) => {
    params.callback(data, false);
  }
};
chart.setDataLoader(dataLoader);
```

## 测试页面

提供了两个测试页面：

1. **主测试页面** (`/demo/klinechartsource`)
   - 完整的图表初始化和数据加载流程
   - 错误处理和状态显示
   - 自动数据生成和加载

2. **简化测试页面** (`simple.vue`)
   - 基础功能测试
   - 详细的调试信息输出
   - 动态导入和错误诊断

## 优势

### 源码版本的优势
1. **完全可控**：可以直接修改源码实现自定义功能
2. **调试友好**：可以在源码中添加断点和日志
3. **版本稳定**：不受npm包更新影响
4. **功能扩展**：可以添加自定义组件和功能
5. **性能优化**：可以针对特定需求优化代码

### npm 包版本的优势
1. **维护简单**：官方维护，自动获得bug修复
2. **升级便捷**：通过包管理器轻松升级
3. **体积优化**：已经过编译优化
4. **兼容性好**：经过广泛测试

## 注意事项

1. **类型定义**：源码版本的类型定义可能与npm包版本略有不同
2. **API差异**：数据加载方式完全不同，需要适配
3. **构建配置**：可能需要调整TypeScript和构建配置
4. **依赖管理**：源码版本不再依赖npm包，可以移除相关依赖

## 故障排除

### 常见问题

1. **图表只显示坐标轴，没有数据**
   - 检查数据加载器实现是否正确
   - 确认回调函数被正确调用
   - 验证数据格式是否符合要求

2. **TypeScript类型错误**
   - 检查导入路径是否正确
   - 确认接口定义是否匹配
   - 使用any类型临时绕过类型检查

3. **容器尺寸问题**
   - 确保容器有明确的宽高设置
   - 检查CSS样式是否正确应用

## 结论

通过源码集成，我们获得了对KLineChart完全的控制权，可以根据业务需求进行深度定制。虽然增加了一定的维护成本，但为项目的长期发展提供了更大的灵活性。