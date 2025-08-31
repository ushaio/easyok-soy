# myklinecharts 组件封装方案

## 目标
- 将 demo 页中的 `kline-chart-card` 区域（交易对信息头 + 时间周期切换 + 图表容器 + 指标开关 tabs）抽取为通用组件，供 demo 及其它页面复用，保持现有效果和交互一致。

## 组件产物
- 目录：`src/components/myklinecharts/`
  - `MyKlineCharts.vue`：主组件（封装 UI 与逻辑，内含图表初始化/销毁、周期与指标控制、导出、网格/十字线开关等）。
  - `types.ts`：对外暴露的类型定义（如 Props、Emits、Indicator/Period 类型）。
  - `README.md`：组件使用说明与 API 文档。

## 外部依赖
- 复用现有图表库封装：`@/components/klinechart-source`（`init/dispose/registerIndicator/getSupportedIndicators` 等）。
- 复用现有扩展指标注册（例：`vwap`）。
- UI：`naive-ui` 的 `NCard / NDropdown` 等。

## 组件边界（封装内容）
- 包含：
  - 交易对信息头（`currentSymbol/currentPrice/24h高低/成交量/涨跌` 显示）。
  - 时间周期切换条（`periodOptions` & `changePeriod`）。
  - 图表容器（`#k-line-chart-container`）与初始化、数据加载、刷新、导出截图。
  - 指标开关 tabs（主图/副图，`createIndicator/removeIndicator` 及限制副图最多 n 个）。
  - 网格/十字线/图表类型切换及持久化（本地存储键前缀可通过 prop 覆盖）。
- 不包含：
  - demo 页中的“控制面板卡片”和“状态信息卡片”区域（统计展示、数据加载说明、交互测试控件）。

## Props（初版）
- `modelValue: string`：当前交易对（如 `BTC-USDT`）。
- `period: string`：当前周期（默认 `1d`）。
- `chartType: 'candle'|'area'|'line'|'ohlc'`：默认 `candle`。
- `priceInfo?: { price:number; change:number; changePercent:number; high:number; low:number; vol:number }`：顶部信息展示。
- `storageKeyPrefix?: string`：本地存储键前缀（默认 `kline_`）。
- `maxSubIndicators?: number`：副图指标最大数量（默认 3）。
- `options?: { periods?: PeriodOption[]; symbols?: SelectOption[] }`：可配置周期和交易对选项。
- `autoInit?: boolean`：挂载后自动初始化图表（默认 true）。

## Emits
- `update:modelValue`：切换交易对。
- `update:period`：切换周期。
- `inited(chart)`：图表初始化完成时回调。
- `error(message)`：错误信息。
- `exported(blob|dataUrl)`：导出图片完成。

## Slots
- `header-right`：头部右侧自定义插槽（如更多操作按钮）。
- `toolbar-right`：周期行右侧插槽（默认展示三点菜单）。
- `indicator-extra`：指标 tabs 区域尾部扩展。

## 内部状态与持久化
- 本地存储键约定（带前缀）：
  - `${prefix}selectedPeriod`、`${prefix}chartType`、`${prefix}indicators`、`${prefix}currentTab`、`${prefix}showGrid`、`${prefix}showCrosshair`、`${prefix}activeSubIndicators`。
- 初始化顺序：恢复持久化 -> 初始化图表 -> 应用样式与指标 -> 监听 resize -> 绑定数据加载器。

## 对外方法（通过 expose）
- `init()`：手动初始化。
- `dispose()`：销毁图表。
- `refresh()`：刷新数据/尺寸。
- `setPeriod(val)`、`setChartType(type)`、`setIndicators(map)`。
- `export()`：导出 PNG。

## 迁移点（从 demo 页复制进入组件）
- 模板：`.kline-chart-card` 内的 DOM 结构与相关样式（保留 class，抽离为组件样式）。
- 脚本：`initChart/changePeriod/createIndicator/removeIndicator/toggleGrid/toggleCrosshair/exportChart` 等函数及依赖状态。
- 样式：与 `.kline-chart-card`、`.period-tabs`、`.indicator-tabs`、`.chart-content`、`.trading-info-header` 相关的样式片段。

## 兼容性与不破坏性
- 组件初始实现保持与 demo 页效果一致。
- demo 页改为：`<MyKlineCharts v-model="currentSymbol" :period.sync="selectedPeriod" :price-info="..." />` 等方式使用。
- 其它页面直接复用组件，无需了解内部实现。

## 实施步骤
1) 抽取模板与样式，参数化交易对与价格信息。
2) 抽取脚本逻辑，改造成接收 props/emit 事件，并做 key 前缀化持久化。
3) 写 README 用法与 API。
4) 替换 demo 页原有 `.kline-chart-card` 为组件调用并接线。
