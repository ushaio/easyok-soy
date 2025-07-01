## 10.0.0-alpha6 

```
2025-06-12
```

- 🆕 样式配置新增 `candle.priceMark.last.extendTexts` ， `candle.tooltip.title` ， `candle.tooltip.legend` ， `indicator.tooltip.title` ， `indicator.tooltip.legend` ， 和 `crosshair.horizontal.features` 。
- 🗑 样式配置删除 `candle.tooltip.defaultValue` ， `candle.tooltip.custom` 请替换为 `candle.tooltip.legend` ，删除 `candle.tooltip.text` ，删除 `indicator.tooltip.showName` ， `indicator.tooltip.showParams` ，请用 `indicator.tooltip.title` ，删除 `indicator.tooltip.defaultValue` ， 请替换为 `indicator.tooltip.legend` ， 删除 `indicator.tooltip.text` 。
- 🐞 修复覆盖物 `onSelected` 和 `onDeselected` 响应错乱问题。
- 🐞 修复样式配置 `candle.type` 是 `ohlc` 时的显示问题。
- 💄 优化覆盖物事件默认事件响应。
- 💄 优化x轴显示。