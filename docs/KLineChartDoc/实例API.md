# 日志

## 10.0.0-alpha6 

```
2025-06-12
```

- 👉 实例api `setCustomApi` 变更为 `setFormatter` ， `getCustomApi` 变更为 `getFormatter`。
- 🆕 实例方法新增 `setDataLoader` ， `setSymbol` ， `getSymbol` ， `setPeriod` ， `getPeriod` 和 `resetData` 。
- 🆕 实例api的 `subscribeAction` 和 `unsubscribeAction` ， 入参 `type` 新增 `onIndicatorTooltipFeatureClick` 和 `onCrosshairFeatureClick` 。
- 🗑 实例api删除 `setLoadMoreData` ， `applyNewData` ， `updateData` ， 请替换为 `setDataLoader` ， 删除 `clearData` ， `setPrecision` 和 `getPrecision`。

# getDom(paneId?, position?) 

`getDom` 获取图表 dom 元素。

## 参考 

```
(paneId?: string, position?: 'root' | 'main' | 'yAxis') => HTMLElement | null
```

参数 

- `paneId` 窗口 id 。
- `position` 位置，支持 `root` ， `main` 和 `yAxis` 。

返回值 

`getDom` 返回一个 `HTMLElement` 或者 `null` 。

## 用法 

基本使用 

```ts
import { init } from 'klinecharts';

const chart = init('getDom-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

const dom = chart.getDom('candle_pane', 'main');
```

# getSize(paneId?, position?) 获取图表的尺寸

`getSize` 获取图表的尺寸。

## 参考 

```
(paneId?: string, position?: 'root' | 'main' | 'yAxis') => Bounding | null
```

参数 

- `paneId` 窗口 id 。
- `position` 位置，支持 `root` ， `main` 和 `yAxis` 。

返回值 

`getDom` 返回一个包含尺寸信息的 `Bounding` 对象或者 `null` 。

## 用法 

基本使用 

```ts
import { init } from 'klinecharts';

const chart = init('getSize-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

const bounding = chart.getSize('candle_pane', 'main');
```

# setStyles(styles) 设置图表样式。

`setStyles` 设置图表样式。

## 参考 

```
(styles: string | Styles) => void
```

参数 

- `styles` 样式，可以是通过 `klinecharts.registerStyles` 注册的样式名，也可以是 `Styles` ， `Styles` 详情参阅 [样式](https://klinecharts.com/guide/styles) ，支持增量。

返回值 

`setStyles` 返回 `undefined` 。

## 用法 

基本使用 

```ts
import { init } from 'klinecharts';

const chart = init('setStyles-basic-chart');
chart.setStyles({
  candle: {
    bar: {
      upColor: '#8fd3e8',
      upBorderColor: '#8fd3e8',
      upWickColor: '#8fd3e8',
      downColor: '#edafda',
      downBorderColor: '#edafda',
      downWickColor: '#edafda',
    }
  }
});

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

```

内置模版 

```ts
import { init } from 'klinecharts';

const chart = init('setStyles-built-in-chart');
chart.setStyles('light');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

```

自定义模版 

```ts
import { init, registerStyles } from 'klinecharts';

registerStyles('customTheme', {
  candle: {
    bar: {
      upColor: '#2b821d',
      upBorderColor: '#2b821d',
      upWickColor: '#2b821d',
      downColor: '#c12e34',
      downBorderColor: '#c12e34',
      downWickColor: '#c12e34',
    }
  }
});

const chart = init('setStyles-extension-chart');
chart.setStyles('customTheme');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

```

# getStyles() 

`getStyles` 获取图表样式配置。

## 参考 

```
() => Styles
```

参数 

`getStyles` 不接收任何参数。

返回值 

`getStyles` 返回完整的样式配置 `Styles` 。

## 用法 

基本使用 

```ts
import { init } from 'klinecharts';

const chart = init('getStyles-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

const styles = chart.getStyles()
```

# setFormatter(formatter) 

`setFormatter` 设置图表的一些内置的格式化api。

## 参考 

```
(
  formatter: {
    formatDate?: (params: {
      dateTimeFormat: Intl.DateTimeFormat
      timestamp: number
      template: string
      type: 'tooltip' | 'crosshair' | 'xAxis'
    }) => string
    formatBigNumber?: (value: string | number) => string
  }
) => void
```

### 参数 

- ```
  formatter
  ```

   格式化的一些api。 

  - `formatDate` 格式化日期。
  - `formatBigNumber` 格式化大的数字，如1000转换成1k，1000000转换为1M等。

### 返回值 

`setFormatter` 返回 `undefined` 。

## 用法 

### 格式化时间 

```ts
import { init, utils } from 'klinecharts'

const chart = init('setFormatter-formatDate-chart')

chart.setFormatter({
  formatDate: ({
    dateTimeFormat,
    timestamp,
    type
  }) => {
    switch (type) {
      case 'tooltip': {
        return utils.formatDate(dateTimeFormat, timestamp, 'YYYY-MM-DD HH:mm')
      }
      case 'crosshair': {
        return utils.formatDate(dateTimeFormat, timestamp, 'YYYY-MM-DD')
      }
      case 'xAxis': {
        return utils.formatDate(dateTimeFormat, timestamp, 'MM-DD')
      }
    }
    return utils.formatDate(dateTimeFormat, timestamp, 'MM-DD HH:mm')
  }
})

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

```

### 格式化大数字 

```ts
import { init } from 'klinecharts'

const chart = init('setFormatter-formatBigNumber-chart')
chart.setFormatter({
  formatBigNumber: value => {
    const v = +value
    if (typeof v === 'number') {
      if (v > 10000) {
        return `${+((v / 10000).toFixed(3))}万`
      }
    }
    return `${value}`
  }
})
chart.createIndicator('VOL')

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

```

# getFormatter() 

`getFormatter` 获取图表的格式化api。

## 参考 

```
() => Formatter
```

### 参数 

`getFormatter` 不接收任何参数。

### 返回值 

`getFormatter` 返回一个包含格式化api的对象 `Formatter` 。

## 用法 

### 基本使用 

```ts
import { init } from 'klinecharts'

const chart = init('getFormatter-chart')

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

const formatter = chart.getFormatter()
console.log(formatter)

```

# setLocale(locale) 

`setLocale` 设置图表的语言。

## 参考 

```
(locale: string) => void
```

参数 

- `locale` 语言名称，已内置 `zh-CN` 和 `en-US` 。

返回值

`setLocale` 返回 `undefined` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('setLocale-basic-chart');
chart.setLocale('zh-CN');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

```

# getLocale() 

`getLocale` 获取图表当前语言。

## 参考 

```
() => string
```

参数 

`getLocale` 不接收任何参数。

返回值

`getLocale` 返回 `string` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('getLocale-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

const locale = chart.getLocale();

```

# setTimezone(timezone) 

`setTimezone` 设置图表的时区。

## 参考 

```
(timezone: string) => void
```

参数 

- `timezone` 时区名，如 `Asia/Shanghai` ，时区对应名字列表请参阅 [时区列表](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones#List) 。

返回值

`setTimezone` 返回 `undefined` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('setTimezone-chart');

chart.setTimezone('Europe/Berlin');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

```

# getTimezone() 

`getTimezone` 获取图表当前时区。

## 参考 

```
() => string
```

参数 

`getTimezone` 不接收任何参数。

返回值

`getTimezone` 返回 `string` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('getTimezone-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

const timezone = chart.getTimezone();

```

# setThousandsSeparator(thousandsSeparator) 

`setThousandsSeparator` 设置图表千分符配置。

## 参考 

```
(
  thousandsSeparator: {
    sign?: string
    format?: (value: number | string) => string
  }
) => void
```

参数 

- ```
  thousandsSeparator
  ```

   千分符配置。 

  - `sign` 千分符符号。
  - `format` 自定义千分符格式化。

返回值

`setThousandsSeparator` 返回 `undefined` 。

## 用法 

### 不显示千分符 

```ts
import { init } from 'klinecharts';

const chart = init('setThousandsSeparator-sign-chart',)

chart.setThousandsSeparator({ sign: '' })

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

```

### 自定义格式化 

```ts
import { init } from 'klinecharts';

const chart = init('setThousandsSeparator-format-chart');

chart.setThousandsSeparator({
  format: value => {
    const sign = '.'
    const v = `${value}`
    if (v.includes('.')) {
      const arr = v.split('.')
      return `${arr[0].replace(/(\d)(?=(\d{3})+$)/g, $1 => `${$1}${sign}`)},${arr[1]}`
    }
    return v.replace(/(\d)(?=(\d{3})+$)/g, $1 => `${$1}${sign}`)
  }
});

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

```

# getThousandsSeparator() 

`getThousandsSeparator` 获取图表千分符配置。

## 参考 

```
() => ThousandsSeparator
```

参数 

`getThousandsSeparator` 不接收任何参数。

返回值

`getThousandsSeparator` 返回一个包含千分符配置的对象 `ThousandsSeparator` 。

## 用法 

### 基本使用 

```ts
import { init } from 'klinecharts';

const chart = init('getThousandsSeparator-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

const thousandsSeparator = chart.getThousandsSeparator();

```

# setDecimalFold(decimalFold) 

`setDecimalFold` 设置图表小数折叠配置。

## 参考 

```
(
  decimalFold: {
    threshold?: number
    format?: (value: number | string) => string
  }
) => void
```

参数 

- ```
  decimalFold
  ```

   折叠配置。 

  - `threshold` 折叠阈值。
  - `format` 自定义折叠格式化。

返回值

`setDecimalFold` 返回 `undefined` 。

## 用法 

### 不折叠小数 

```ts
import { init } from 'klinecharts';

const chart = init('setDecimalFold-threshold-chart');

chart.setPrecision({ price: 10 });
chart.setDecimalFold({ threshold: 1000 });

fetch('https://klinecharts.com/datas/kline2.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

```

### 自定义格式化 

```ts
import { init } from 'klinecharts';

const subscriptNumbers = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉'
}


const chart = init('setDecimalFold-format-chart');

chart.setPrecision({ price: 10 });
chart.setDecimalFold({
  format: value => {
    const vl = `${value}`;
    const reg = new RegExp('\\.0{3,}[1-9][0-9]*$');
    if (reg.test(vl)) {
      const result = vl.split('.');
      const lastIndex = result.length - 1;
      const v = result[lastIndex];
      const match = /0*/.exec(v);
      if (match) {
        const count = `${match[0].length}`;
        result[lastIndex] = v.replace(/0*/, `0${count.replace(/\d/, $1 => subscriptNumbers[$1] ?? '')}`);
        return result.join('.')
      }
    }
    return vl;
  }
})

fetch('https://klinecharts.com/datas/kline2.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

```

# getDecimalFold() 

`getDecimalFold` 获取图表小数折叠配置。

## 参考 

```
() => DecimalFold
```

参数 

`getDecimalFold` 不接收任何参数。

返回值

`getDecimalFold` 返回一个包含小数折叠配置的对象 `DecimalFold` 。

## 用法 

### 基本使用 

```ts
import { init } from 'klinecharts';

const chart = init('getDecimalFold-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

const decimalFold = chart.getDecimalFold();

```

# setOffsetRightDistance(distance) 

`setOffsetRightDistance` 设置图表最后一根蜡烛柱距离最右侧的距离。

## 参考 

```
(distance: number) => void
```

参数 

- `distance` 距离。

返回值

`setOffsetRightDistance` 返回 `undefined` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('setOffsetRightDistance-chart');
chart.setOffsetRightDistance(160);

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

```

# getOffsetRightDistance() 

`getOffsetRightDistance` 获取图表最后一根蜡烛柱距离最右侧的距离。

## 参考 

```
() => number
```

参数 

`getOffsetRightDistance` 不接收任何参数。

返回值

`getOffsetRightDistance` 返回 `number` 。

## 用法 

### 基本使用 

```ts
import { init } from 'klinecharts';

const chart = init('getOffsetRightDistance-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

const distance = chart.getOffsetRightDistance();

```

# setMaxOffsetLeftDistance(distance) 

`setMaxOffsetLeftDistance` 设置图表第一根蜡烛柱距离最左侧的最大距离。

## 参考 

```
(distance: number) => void
```

参数 

- `distance` 距离。

返回值

`setMaxOffsetLeftDistance` 返回 `undefined` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('setMaxOffsetLeftDistance-chart');
chart.setMaxOffsetLeftDistance(160);

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})
```

# setMaxOffsetRightDistance(distance) 

`setMaxOffsetRightDistance` 设置图表最后一根蜡烛柱距离最右侧的最大距离。

## 参考 

```
(distance: number) => void
```

参数 

- `distance` 距离。

返回值

`setMaxOffsetRightDistance` 返回 `undefined` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('setMaxOffsetRightDistance-chart');
chart.setMaxOffsetRightDistance(160);

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

```

# setLeftMinVisibleBarCount(count) 

`setLeftMinVisibleBarCount` 设置图表左边最小可见蜡烛柱的数量。

## 参考 

```
(count: number) => void
```

参数 

- `count` 数量。

返回值

`setLeftMinVisibleBarCount` 返回 `undefined` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('setLeftMinVisibleBarCount-chart');
chart.setLeftMinVisibleBarCount(6);

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

```

# setRightMinVisibleBarCount(count) 

`setRightMinVisibleBarCount` 设置图表右边最小可见蜡烛柱的数量。

## 参考 

```
(count: number) => void
```

参数 

- `count` 数量。

返回值

`setRightMinVisibleBarCount` 返回 `undefined` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('setRightMinVisibleBarCount-chart');
chart.setRightMinVisibleBarCount(6);

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

```

# setBarSpace(space) 

`setBarSpace` 设置图表单根蜡烛柱所占的空间大小。

## 参考 

```
(space: number) => void
```

参数 

- `space` 空间大小，范围在 1 到 50 之间。

返回值

`setBarSpace` 返回 `undefined` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('setBarSpace-chart');
chart.setBarSpace(4);

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

```

# getBarSpace() 

`getBarSpace` 获取图表单根蜡烛柱所占空间信息。

## 参考 

```
() => BarSpace
```

参数 

`getBarSpace` 不接收任何参数。

返回值

`getBarSpace` 返回一个包含单根蜡烛柱所占空间信息的对象 `BarSpace` 。

## 用法 

### 基本使用 

```ts
import { init } from 'klinecharts';

const chart = init('getBarSpace-chart');

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

const barSpace = chart.getBarSpace()
```

# setSymbol(symbol) 🆕

`setSymbol` 设置交易对。

## 参考 

```
(
  symbol: {
    ticker: string
    pricePrecision?: number
    volumePrecision?: number
  }
) => void
```

### 参数 

- ```
  symbol
  ```

   交易对信息。 

  - `ticker` 交易对唯一标识。
  - `pricePrecision` 价格精度。
  - `volumePrecision` 数量精度。

### 返回值 

`setSymbol` 返回 `undefined` 。

## 用法 

### 基本使用 

```ts
import { init } from 'klinecharts'

const chart = init('setSymbol-chart')

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

```



# getSymbol() 🆕

`getSymbol` 获取当前交易对。

## 参考 

```
() => SymbolInfo | null
```

### 参数 

`getSymbol` 不接收任何参数。

### 返回值 

`getSymbol` 返回一个包含交易对信息的 `SymbolInfo` 对象或者 `null` 。

## 用法 

### 基本使用 

```ts
import { init } from 'klinecharts'

const chart = init('getSymbol-chart')

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

const symbol = chart.getSymbol()

```

# setPeriod(period) 🆕

`setPeriod` 设置周期。

## 参考 

```
(
  period: {
    type: 'second' | 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year'
    span: number
  }
) => void
```

### 参数 

- ```
  period
  ```

   时间周期。 

  - `type` 类型，支持 `second` ， `minute` ， `hour` ， `day` ， `week` ， `month` 和 `year` 。
  - `span` 时间跨度。

### 返回值 

`setPeriod` 返回 `undefined` 。

## 用法 

### 基本使用 

```ts
import { init } from 'klinecharts'

const chart = init('setPeriod-chart')

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

```

# getPeriod() 🆕

`getPeriod` 获取当前周期。

## 参考 

```
() => Period | null
```

### 参数 

`getPeriod` 不接收任何参数。

### 返回值 

`getPeriod` 返回一个包含周期信息的 `Period` 对象或者 `null` 。

## 用法 

### 基本使用 

```ts
import { init } from 'klinecharts'

const chart = init('getPeriod-chart')

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

const period = chart.getPeriod()

```

# setDataLoader(dataLoader) 🆕

`setDataLoader` 设置数据加载器。

## 参考 

```
(
  dataLoader: {
    getBars: (params: object) => void | Promise<void>
    subscribeBar?: (params: object) => void
    unsubscribeBar?: (params: object) => void
  }
) => void
```

### 参数 

- ```
  dataLoader
  ```

   数据加载器。 

  - `getBars` 获取数据，会在设置交易对信息，设置周期和图表左右拖动到边界时触发。
  - `subscribeBar` 订阅实时的数据，会在设置交易对信息，设置周期，`getBars` 完成之后触发。
  - `unsubscribeBar` 取消订阅实时的数据，会在设置交易对信息，设置周期后触发。

### 返回值 

`setDataLoader` 返回 `undefined` 。

## 用法 

### 基本使用 

```ts
import { init } from 'klinecharts'

const chart = init('setDataLoader-chart')

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  },
  subscribe: (params) => {},
  unsubscribe: (params) => {}
})

```

# resetData() 🆕

`resetData` 重置图表数据。

## 参考 

```
() => void
```

### 参数 

`resetData` 不接收任何参数。

### 返回值 

`resetData` 返回 `undefined` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts'

const chart = init('resetData-chart')

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})
setTimeout(() => {
  chart.resetData()
}, 5000)

```

# getDataList() 🆕

`getDataList` 获取图表当前数据。

## 参考 

```
() => KLineData[]
```

### 参数 

`getDataList` 不接收任何参数。

### 返回值 

`getDataList` 返回 `KLineData` 数组。

## 用法 

### 基本使用 

```ts
import { init } from 'klinecharts'

const chart = init('getDataList-chart')

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

const dataList = chart.getDataList()

```

# getVisibleRange() 🆕

`getVisibleRange` 获取图表可见区间信息。

## 参考 

```
() => VisibleRange
```

### 参数 

`getVisibleRange` 不接收任何参数。

### 返回值 

`getVisibleRange` 返回一个包含区间信息的对象 `VisibleRange` 。

## 用法 

### 基本使用 

```ts
import { init } from 'klinecharts'

const chart = init('getVisibleRange-chart')

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

const visibleRange = chart.getVisibleRange()

```

# createIndicator(indicator, isStack?, paneOptions?) 

`createIndicator` 创建指标。

## 参考 

```
(
  indicator: string | {
    name: string
    id?: string
    shortName?: string
    precision?: number
    calcParams?: unknown[]
    shouldOhlc?: boolean
    shouldFormatBigNumber?: boolean
    visible?: boolean
    zLevel?: number
    extendData?: unknown
    series?: 'normal' | 'price' | 'volume',
    figures?: Array<{
      key: string
      title?: string
      type?: string
      baseValue?: number
      attrs?: (params: object) => object
      styles?: (params: object) => object
    }>
    minValue?: number
    maxValue?: number
    styles?: Partial<IndicatorStyle>
    shouldUpdate?: (prev: Indicator, current: Indicator) => (boolean | { calc: boolean, draw: boolean })
    calc?: (kLineDataList: KLineData[], indicator: Indicator) => unknown[] | Promise<unknown[]>
    regenerateFigures?: (calcParams: unknown[]) => Array<{
      key: string
      title?: string
      type?: string
      baseValue?: number
      attrs?: (params: object) => object
      styles?: (params: object) => object
    }>
    createTooltipDataSource?: (params: object) => ({
      name?: string
      calcParamsText?: string
      features?: Array<{
        id?: string
        position?: 'left' | 'middle' | 'right'
        marginLeft?: number
        marginTop?: number
        marginRight?: number
        marginBottom?: number
        paddingLeft?: number
        paddingTop?: number
        paddingRight?: number
        paddingBottom?: number
        size?: number
        color?: string
        activeColor?: string
        backgroundColor?: string
        activeBackgroundColor?: string
        type?: 'path' | 'icon_font'
        path?: {
          style?: 'stroke' | 'fill'
          path?: string
          lineWidth?: number
        }
        iconFont?: {
          content?: string
          family?: string
        }
      }>
      legends?: Array<{
        title: string |
          {
            text: string
            color: string
          }
        value: string |
          {
            text: string
            color: string
          }
      }>
    })
    draw?: (params: object) => boolean
    onDataStateChange?: (params: object) => void
  },
  isStack?: boolean,
  paneOptions: {
    id?: string
    height?: number
    minHeight?: number
    dragEnabled?: boolean
    order?: number
    state?: 'normal' | 'maximize' | 'minimize'
    axis?: {
      name: string
      reverse?: boolean
      inside?: boolean
      position?: 'left' | 'right'
      scrollZoomEnabled?: boolean
      gap?: {
        top?: number
        bottom?: number
      }
      createRange?: (params: object) => ({
        from: number
        to: number
        range: number
        realFrom: number
        realTo: number
        realRange: number
        displayFrom: number
        displayTo: number
        displayRange: number
      })
      createTicks?: (params: object) => Array<{
        coord: number
        value: number | string
        text: string
      }>
    }
  }
) => string | null
```

### 参数 

- ```
  indicator
  ```

   指标配置，可以是指标名，也可以是一个对象。对象参数如下。 

  - `name` 名称。

  - `id` 指标 id 。

  - `shortName` 简短名称，用于提示显示。

  - `precision` 精度。

  - `calcParams` 计算参数。

  - `shouldOhlc` 是否需要显示 `ohlc` 柱。

  - `shouldFormatBigNumber` 是否需要将大数字格式化显示。

  - `visible` 是否可见。

  - `zLevel` 层级，只作用于指标与指标之间。

  - `extendData` 自定义扩展数据。

  - `series` 系列，支持 `normal` ， `price` 和 `volume` ，当是 `price` 并且没有设置 `precision` 时，精度将随着价格精度变化，当是 `volume` 并且没有设置 `precision` 时，精度将随数量精度变化。

  - ```
    figures
    ```

     图形配置，是一个数组，子项是包含配置的 

    ```
    object
    ```

     。 

    - `key` 数据取值的标识，与 `calc` 返回的数据子项的 `key` 对应。
    - `type` 图形类型，支持 `klinecharts.getSupportedFigures` 返回值存在的类型。
    - `baseValue` 基本对照值，目前仅仅作用于 `type` 是 `rect` 和 `bar` 的时候，当此值有效时，图形将会以此值为基准上下绘制。
    - `attrs` 属性值，是一个方法，返回值是 `klinecharts.getFigureClass` 得到的对象所需要的属性。
    - `styles` 样式，是一个方法，返回值是 `klinecharts.getFigureClass` 得到的对象所需要的样式。

  - `minValue` 指定最小值。

  - `maxValue` 指定最大值。

  - `styles` 样式配置，类型同通用样式 `Styles` 中的 `indicator` 。

  - `shouldUpdate` 手动控制是否需要更新。

  - `calc` 计算方法。

  - `regenerateFigures` 重新生成基础图形配置，当 `calcParams` 变化时触发，返回值类型同 `figures` 。

  - `createTooltipDataSource` 创建自定义的提示信息。

  - `draw` 自定义绘制方法，如果返回值是 `true` ，则会覆盖默认的绘制。

  - `onDataStateChange` 数据变化回调通知。

- `isStack` 是否叠加。

- ```
  paneOptions
  ```

   窗口配置。 

  - `id` 窗口id。

  - `height` 高度。

  - `minHeight` 最小高度。

  - `dragEnabled` 是否可以拖拽调整高度。

  - `order` 顺序。

  - `state` 状态，支持 `normal` ， `maximize` 和 `minimize` 。

  - ```
    axis
    ```

     坐标轴配置。 

    - `name` 坐标轴名称。

    - `reverse` 是否反向。

    - `inside` 是否在内部。

    - `position` 位置，支持 `left` 和 `right` 。

    - `scrollZoomEnabled` 是否允许滚动缩放。

    - ```
      gap
      ```

       上下边距配置。 

      - `top` 上边距。
      - `bottom` 下边距。

    - `createRange` 创建轴上取值范围回调方法。

    - `createTicks` 创建分割信息回调方法。

### 返回值 

`createIndicator` 返回指标id `string` 或者 `null`。

## 用法 

### 基本使用 

```ts
import { init } from 'klinecharts'

const chart = init('createIndicator-basic-chart')
chart.createIndicator('MA', false, { id: 'candle_pane' })
chart.createIndicator('VOL')

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

```

### 使用自定义指标 

```ts
import { init, registerIndicator } from 'klinecharts'

registerIndicator({
  name: 'customIndicatorBasic',
  shortName: 'Basic',
  series: 'price',
  figures: [{
    key: 'close',
    title: 'close: ',
    type: 'line'
  }],
  calc: dataList => dataList.map(data => ({ close: data.close }))
})

const chart = init('custom-indicator-basic-chart')

chart.createIndicator('customIndicatorBasic')

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

```

### 指标叠加

```ts
import { init } from 'klinecharts'

const chart = init('createIndicator-stack-chart')
chart.createIndicator('MA', false, { id: 'candle_pane' })
chart.createIndicator('EMA', true, { id: 'candle_pane' })

const id = chart.createIndicator('BOLL')
chart.createIndicator('EMA', true, { id })

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

```

### 设置指标属性 

```ts
import { init } from 'klinecharts'

const chart = init('createIndicator-object-chart')
chart.createIndicator({
  name: 'MA',
  shouldOhlc: false,
  precision: 1,
  calcParams: [10, 30],
  styles: {
    lines: [
      { color: '#8fd3e8' },
      { color: '#edafda' }
    ]
  }
})

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

```

### 设置窗口基础属性 

```ts
import { init } from 'klinecharts'

const chart = init('createIndicator-paneOptions-basic-chart')
chart.createIndicator('VOL', false, { height: 200, dragEnabled: false })

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

```

### 设置窗口坐标轴 

```ts
import { init } from 'klinecharts'

const chart = init('createIndicator-paneOptions-axis-chart')
chart.createIndicator(
  'MA',
  false,
  {
    id: 'candle_pane',
    axis: {
      createTicks: ({ defaultTicks }) => {
        return defaultTicks.map(
          ({ coord, value, text }) => ({ coord, value, text: `$${text}` })
        )
      }
    }
  }
)

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

```

# overrideIndicator(indicator) 

`overrideIndicator` 覆盖指标属性。

## 参考 

```
(
  indicator: {
    id?: string
    paneId?: string
    name?: string
    shortName?: string
    precision?: number
    calcParams?: unknown[]
    shouldOhlc?: boolean
    shouldFormatBigNumber?: boolean
    visible?: boolean
    zLevel?: number
    extendData?: unknown
    series?: 'normal' | 'price' | 'volume',
    figures?: Array<{
      key: string
      title?: string
      type?: string
      baseValue?: number
      attrs?: (params: object) => object
      styles?: (params: object) => object
    }>
    minValue?: number
    maxValue?: number
    styles?: Partial<IndicatorStyle>
    shouldUpdate?: (prev: Indicator, current: Indicator) => (boolean | { calc: boolean, draw: boolean })
    calc?: (kLineDataList: KLineData[], indicator: Indicator) => unknown[] | Promise<unknown[]>
    regenerateFigures?: (calcParams: unknown[]) => Array<{
      key: string
      title?: string
      type?: string
      baseValue?: number
      attrs?: (params: object) => object
      styles?: (params: object) => object
    }>
    createTooltipDataSource?: (params: object) => ({
      name?: string
      calcParamsText?: string
      features?: Array<{
        id?: string
        position?: 'left' | 'middle' | 'right'
        marginLeft?: number
        marginTop?: number
        marginRight?: number
        marginBottom?: number
        paddingLeft?: number
        paddingTop?: number
        paddingRight?: number
        paddingBottom?: number
        size?: number
        color?: string
        activeColor?: string
        backgroundColor?: string
        activeBackgroundColor?: string
        type?: 'path' | 'icon_font'
        path?: {
          style?: 'stroke' | 'fill'
          path?: string
          lineWidth?: number
        }
        iconFont?: {
          content?: string
          family?: string
        }
      }>
      legends?: Array<{
        title: string |
          {
            text: string
            color: string
          }
        value: string |
          {
            text: string
            color: string
          }
      }>
    })
    draw?: (params: object) => boolean
    onDataStateChange?: (params: object) => void
  }
) => void
```

### 参数 

- ```
  indicator
  ```

   指标配置。 

  - `id` 指标id。

  - `paneId` 窗口id。

  - `name` 名称。

  - `shortName` 简短名称，用于提示显示。

  - `precision` 精度。

  - `calcParams` 计算参数。

  - `shouldOhlc` 是否需要显示 `ohlc` 柱。

  - `shouldFormatBigNumber` 是否需要将大数字格式化显示。

  - `visible` 是否可见。

  - `zLevel` 层级，只作用于指标与指标之间。

  - `extendData` 自定义扩展数据。

  - `series` 系列，支持 `normal` ， `price` 和 `volume` ，当是 `price` 并且没有设置 `precision` 时，精度将随着价格精度变化，当是 `volume` 并且没有设置 `precision` 时，精度将随数量精度变化。

  - ```
    figures
    ```

     图形配置，是一个数组，子项是包含配置的 

    ```
    object
    ```

     。 

    - `key` 数据取值的标识，与 `calc` 返回的数据子项的 `key` 对应。
    - `type` 图形类型，支持 `klinecharts.getSupportedFigures` 返回值存在的类型。
    - `baseValue` 基本对照值，目前仅仅作用于 `type` 是 `rect` 和 `bar` 的时候，当此值有效时，图形将会以此值为基准上下绘制。
    - `attrs` 属性值，是一个方法，返回值是 `klinecharts.getFigureClass` 得到的对象所需要的属性。
    - `styles` 样式，是一个方法，返回值是 `klinecharts.getFigureClass` 得到的对象所需要的样式。

  - `minValue` 指定最小值。

  - `maxValue` 指定最大值。

  - `styles` 样式配置，类型同通用样式 `Styles` 中的 `indicator` 。

  - `shouldUpdate` 手动控制是否需要更新。

  - `calc` 计算方法。

  - `regenerateFigures` 重新生成基础图形配置，当 `calcParams` 变化时触发，返回值类型同 `figures` 。

  - `createTooltipDataSource` 创建自定义的提示信息。

  - `draw` 自定义绘制方法，如果返回值是 `true` ，则会覆盖默认的绘制。

  - `onDataStateChange` 数据变化回调通知。

提示

其中 `id`，`paneId` 和 `name` 是索引，如果入参包含这三个参数，会根据这三个参数查找符合条件的指标来覆盖。

### 返回值 

`overrideIndicator` 返回 `undefined` 。

## 用法 

### 基本使用 

```ts
import { init } from 'klinecharts'

const chart = init('overrideIndicator-basic-chart')
chart.createIndicator('MA', false, { id: 'candle_pane' })
chart.createIndicator('MA')
chart.overrideIndicator({
  name: 'MA',
  shouldOhlc: false,
  precision: 1,
  calcParams: [10, 30],
  styles: {
    lines: [
      { color: '#8fd3e8' },
      { color: '#edafda' }
    ]
  }
})

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

```

### 覆盖指定窗口上的指标属性 

```ts
import { init } from 'klinecharts'

const chart = init('overrideIndicator-paneId-chart')
chart.createIndicator('MA', false, { id: 'candle_pane' })
chart.createIndicator('MA')
chart.overrideIndicator({
  name: 'MA',
  shouldOhlc: false,
  precision: 1,
  calcParams: [10, 30],
  styles: {
    lines: [
      { color: '#8fd3e8' },
      { color: '#edafda' }
    ]
  }
}, 'candle_pane')

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

```

# getIndicators(filter?) 

`getIndicators` 获取指标信息。

## 参考 

```
(
  filter?: {
    id?: string
    name?: string
    paneId?: string
  }
) => Indicator[]
```

### 参数 

- ```
  filter
  ```

   过滤参数。 

  - `id` 指标id。
  - `name` 指标名称。
  - `paneId` 窗口id。

### 返回值 

`getIndicators` 返回 `Indicator[]` 。

## 用法 

### 基本使用 

```ts
import { init } from 'klinecharts'

const chart = init('getIndicators-chart')
chart.createIndicator('MA', false, { id: 'candle_pane' })
chart.createIndicator('VOL')

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

const indicators = chart.getIndicators({
  paneId: 'candle_pane',
  name: 'MA'
})

```

# removeIndicator(filter?) 

`removeIndicator` 移除指标。

## 参考 

```
(
  filter?: {
    id?: string
    name?: string
    paneId?: string
  }
) => boolean
```

### 参数 

- ```
  filter
  ```

   过滤参数。 

  - `id` 指标id。
  - `name` 指标名称。
  - `paneId` 窗口id。

### 返回值 

`removeIndicator` 返回 `boolean` 。

## 用法 

### 基本使用 

```ts
import { init } from 'klinecharts'

const chart = init('removeIndicator-chart')
chart.createIndicator('MA', false, { id: 'candle_pane' })
chart.createIndicator('VOL')

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

setTimeout(() => {
  chart.removeIndicator({ name: 'MA' })
}, 5000)

```

# createOverlay(value) 

`createOverlay` 创建覆盖物。

## 参考 

```
(
  value:
    string |
    {
      name: string
      id?: string
      groupId?: string
      paneId?: string
      lock?: boolean
      visible?: boolean
      zLevel?: number
      needDefaultPointFigure?: boolean
      needDefaultXAxisFigure?: boolean
      needDefaultYAxisFigure?: boolean
      mode?: 'normal' | 'weak_magnet' | 'strong_magnet'
      modeSensitivity?: number
      points?: Array<{ timestamp: number, dataIndex?: number, value?: number }>
      extendData?: any
      styles?: object
      onDrawStart?: (event: object) => boolean
      onDrawing?: (event: object) => boolean
      onDrawEnd?: (event: object) => boolean
      onClick?: (event: object) => boolean
      onDoubleClick?: (event: object) => boolean
      onRightClick?: (event: object) => boolean
      onPressedMoveStart?: (event: object) => boolean
      onPressedMoving?: (event: object) => boolean
      onPressedMoveEnd?: (event: object) => boolean
      onMouseEnter?: (event: object) => boolean
      onMouseLeave?: (event: object) => boolean
      onRemoved?: (event: object) => boolean
      onSelected?: (event: object) => boolean
      onDeselected?: (event: object) => boolean
    } |
    Array<
      string |
      {
        name: string
        id?: string
        groupId?: string
        paneId?: string
        lock?: boolean
        visible?: boolean
        zLevel?: number
        needDefaultPointFigure?: boolean
        needDefaultXAxisFigure?: boolean
        needDefaultYAxisFigure?: boolean
        mode?: 'normal' | 'weak_magnet' | 'strong_magnet'
        modeSensitivity?: number
        points?: Array<{ timestamp: number, dataIndex?: number, value?: number }>
        extendData?: any
        styles?: object
        onDrawStart?: (event: object) => boolean
        onDrawing?: (event: object) => boolean
        onDrawEnd?: (event: object) => boolean
        onClick?: (event: object) => boolean
        onDoubleClick?: (event: object) => boolean
        onRightClick?: (event: object) => boolean
        onPressedMoveStart?: (event: object) => boolean
        onPressedMoving?: (event: object) => boolean
        onPressedMoveEnd?: (event: object) => boolean
        onMouseEnter?: (event: object) => boolean
        onMouseLeave?: (event: object) => boolean
        onRemoved?: (event: object) => boolean
        onSelected?: (event: object) => boolean
        onDeselected?: (event: object) => boolean
      }
    >
) => void
```

### 参数 

- ```
  value
  ```

   覆盖物配置，可以是覆盖物名称，可以是覆盖物对象，也可以是覆盖物名称和对象组成的数组。 

  - `name` 覆盖物名称。
  - `id` 覆盖物id。
  - `groupId` 编组id。
  - `paneId` 窗口id。
  - `lock` 是否锁定不让拖动。
  - `visible` 是否可见。
  - `zLevel` 绘制层级，值越大，越靠前显示，只作用于覆盖物之间。
  - `needDefaultPointFigure` 是否需要默认的点对应的图形。
  - `needDefaultXAxisFigure` 是否需要默认的x轴上的图形。
  - `needDefaultYAxisFigure` 是否需要默认的y轴上的图形。
  - `mode` 模式，支持 `normal` ， `weak_magnet` 和 `strong_magnet` 。
  - `modeSensitivity` 模式灵敏度，仅 mode 是 `weak_magnet` 时有效。
  - `points` 点信息。
  - `extendData` 自定义扩展数据。
  - `styles` 样式配置。
  - `onDrawStart` 开始绘制事件。
  - `onDrawing` 绘制中事件。
  - `onDrawEnd` 绘制结束事件。
  - `onClick` 点击事件。
  - `onDoubleClick` 双击事件。
  - `onRightClick` 右击事件。
  - `onPressedMoveStart` 按住开始移动事件。
  - `onPressedMoving` 按住移动中事件。
  - `onPressedMoveEnd` 按住移动结束事件。
  - `onMouseEnter` 鼠标移入事件。
  - `onMouseLeave` 鼠标移出事件。
  - `onRemoved` 删除事件。
  - `onSelected` 选中事件。
  - `onDeselected` 取消选中事件。

### 返回值 

`createOverlay` 返回 `string` 或者 `null` 或者 `Array<string | null>` 。

## 用法 

### 基本使用 

```ts
import { init } from 'klinecharts'

const chart = init('createOverlay-basic-chart')

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

chart.createOverlay('segment')

```

# createOverlay(value) 

`createOverlay` 创建覆盖物。

## 参考 

```
(
  value:
    string |
    {
      name: string
      id?: string
      groupId?: string
      paneId?: string
      lock?: boolean
      visible?: boolean
      zLevel?: number
      needDefaultPointFigure?: boolean
      needDefaultXAxisFigure?: boolean
      needDefaultYAxisFigure?: boolean
      mode?: 'normal' | 'weak_magnet' | 'strong_magnet'
      modeSensitivity?: number
      points?: Array<{ timestamp: number, dataIndex?: number, value?: number }>
      extendData?: any
      styles?: object
      onDrawStart?: (event: object) => boolean
      onDrawing?: (event: object) => boolean
      onDrawEnd?: (event: object) => boolean
      onClick?: (event: object) => boolean
      onDoubleClick?: (event: object) => boolean
      onRightClick?: (event: object) => boolean
      onPressedMoveStart?: (event: object) => boolean
      onPressedMoving?: (event: object) => boolean
      onPressedMoveEnd?: (event: object) => boolean
      onMouseEnter?: (event: object) => boolean
      onMouseLeave?: (event: object) => boolean
      onRemoved?: (event: object) => boolean
      onSelected?: (event: object) => boolean
      onDeselected?: (event: object) => boolean
    } |
    Array<
      string |
      {
        name: string
        id?: string
        groupId?: string
        paneId?: string
        lock?: boolean
        visible?: boolean
        zLevel?: number
        needDefaultPointFigure?: boolean
        needDefaultXAxisFigure?: boolean
        needDefaultYAxisFigure?: boolean
        mode?: 'normal' | 'weak_magnet' | 'strong_magnet'
        modeSensitivity?: number
        points?: Array<{ timestamp: number, dataIndex?: number, value?: number }>
        extendData?: any
        styles?: object
        onDrawStart?: (event: object) => boolean
        onDrawing?: (event: object) => boolean
        onDrawEnd?: (event: object) => boolean
        onClick?: (event: object) => boolean
        onDoubleClick?: (event: object) => boolean
        onRightClick?: (event: object) => boolean
        onPressedMoveStart?: (event: object) => boolean
        onPressedMoving?: (event: object) => boolean
        onPressedMoveEnd?: (event: object) => boolean
        onMouseEnter?: (event: object) => boolean
        onMouseLeave?: (event: object) => boolean
        onRemoved?: (event: object) => boolean
        onSelected?: (event: object) => boolean
        onDeselected?: (event: object) => boolean
      }
    >
) => void
```

参数 

- ```
  value
  ```

   覆盖物配置，可以是覆盖物名称，可以是覆盖物对象，也可以是覆盖物名称和对象组成的数组。 

  - `name` 覆盖物名称。
  - `id` 覆盖物id。
  - `groupId` 编组id。
  - `paneId` 窗口id。
  - `lock` 是否锁定不让拖动。
  - `visible` 是否可见。
  - `zLevel` 绘制层级，值越大，越靠前显示，只作用于覆盖物之间。
  - `needDefaultPointFigure` 是否需要默认的点对应的图形。
  - `needDefaultXAxisFigure` 是否需要默认的x轴上的图形。
  - `needDefaultYAxisFigure` 是否需要默认的y轴上的图形。
  - `mode` 模式，支持 `normal` ， `weak_magnet` 和 `strong_magnet` 。
  - `modeSensitivity` 模式灵敏度，仅 mode 是 `weak_magnet` 时有效。
  - `points` 点信息。
  - `extendData` 自定义扩展数据。
  - `styles` 样式配置。
  - `onDrawStart` 开始绘制事件。
  - `onDrawing` 绘制中事件。
  - `onDrawEnd` 绘制结束事件。
  - `onClick` 点击事件。
  - `onDoubleClick` 双击事件。
  - `onRightClick` 右击事件。
  - `onPressedMoveStart` 按住开始移动事件。
  - `onPressedMoving` 按住移动中事件。
  - `onPressedMoveEnd` 按住移动结束事件。
  - `onMouseEnter` 鼠标移入事件。
  - `onMouseLeave` 鼠标移出事件。
  - `onRemoved` 删除事件。
  - `onSelected` 选中事件。
  - `onDeselected` 取消选中事件。

返回值

`createOverlay` 返回 `string` 或者 `null` 或者 `Array<string | null>` 。

## 用法 

### 基本使用 

```ts
import { init } from 'klinecharts'

const chart = init('createOverlay-basic-chart')

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

chart.createOverlay('segment')

```

### 使用自定义覆盖物 

```ts
import { init, registerFigure, registerOverlay } from 'klinecharts'

registerFigure({
  name: 'diamond',
  draw: (ctx, attrs, styles) => {
    const { x, y, width, height } = attrs
    const { color } = styles
    ctx.beginPath()
    ctx.moveTo(x - width / 2, y)
    ctx.lineTo(x, y - height / 2)
    ctx.lineTo(x + width / 2, y)
    ctx.lineTo(x, y + height / 2)
    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
  },
  checkEventOn: (coordinate, attrs) => {
    const { x, y } = coordinate
    const { width, height } = attrs
    return Math.abs(x * height) + Math.abs(y * width) <= width * height / 2
  }
})

registerOverlay({
  name: 'customOverlayCustomFigure',
  totalStep: 2,
  createPointFigures: ({ coordinates }) => {
    return {
      type: 'diamond',
      attrs: {
        x: coordinates[0].x,
        y: coordinates[0].y,
        width: 50,
        height: 50
      },
      styles: { color: '#a0a7e6' }
    }
  }
})

const chart = init('custom-figure-custom-overlay-chart')

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
        const data = dataList[dataList.length - 10]
        chart.createOverlay({
          name: 'customOverlayCustomFigure',
          points: [{ timestamp: data.timestamp, value: data.close }]
        })
      })
  }
})

```

### 立即完成创建 

```ts
import { init } from 'klinecharts'

const chart = init('createOverlay-points-chart')

chart.setSymbol({ ticker: 'TestSymbol' })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
        const startData = dataList[dataList.length - 50]
        const endData = dataList[dataList.length - 10]
        chart.createOverlay({
          name: 'segment',
          paneId: 'candle_pane',
          points: [
            { timestamp: startData.timestamp, value: startData.high },
            { timestamp: endData.timestamp, value: endData.low }
          ]
        })
      })
  }
})

```

### 批量创建 

```ts
import { init } from 'klinecharts';

const chart = init('createOverlay-batch-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => {
    chart.applyNewData(dataList);
    const startData = dataList[dataList.length - 50];
    const endData = dataList[dataList.length - 10];
    chart.createOverlay([
      {
        name: 'segment',
        paneId: 'candle_pane',
        points: [
          { timestamp: startData.timestamp, value: startData.high },
          { timestamp: endData.timestamp, value: endData.low }
        ]
      },
      {
        name: 'priceLine',
        paneId: 'candle_pane',
        points: [
          { timestamp: startData.timestamp, value: startData.close },
        ]
      }
    ]);
  });
```

# overlayOverlay(overlay) 

`overlayOverlay` 覆盖覆盖物属性。

## 参考 

```
(
  overlay: {
    name?: string
    id?: string
    groupId?: string
    paneId?: string
    lock?: boolean
    visible?: boolean
    zLevel?: number
    needDefaultPointFigure?: boolean
    needDefaultXAxisFigure?: boolean
    needDefaultYAxisFigure?: boolean
    mode?: 'normal' | 'weak_magnet' | 'strong_magnet'
    modeSensitivity?: number
    points?: Array<{ timestamp: number, dataIndex?: number, value?: number }>
    extendData?: any
    styles?: object
    onDrawStart?: (event: object) => boolean
    onDrawing?: (event: object) => boolean
    onDrawEnd?: (event: object) => boolean
    onClick?: (event: object) => boolean
    onDoubleClick?: (event: object) => boolean
    onRightClick?: (event: object) => boolean
    onPressedMoveStart?: (event: object) => boolean
    onPressedMoving?: (event: object) => boolean
    onPressedMoveEnd?: (event: object) => boolean
    onMouseEnter?: (event: object) => boolean
    onMouseLeave?: (event: object) => boolean
    onRemoved?: (event: object) => boolean
    onSelected?: (event: object) => boolean
    onDeselected?: (event: object) => boolean
  }
) => boolean
```

参数 

- ```
  overlay
  ```

   覆盖物配置。 

  - `name` 覆盖物名称。
  - `id` 覆盖物id。
  - `groupId` 编组id。
  - `paneId` 窗口id。
  - `lock` 是否锁定不让拖动。
  - `visible` 是否可见。
  - `zLevel` 绘制层级，值越大，越靠前显示，只作用于覆盖物之间。
  - `needDefaultPointFigure` 是否需要默认的点对应的图形。
  - `needDefaultXAxisFigure` 是否需要默认的x轴上的图形。
  - `needDefaultYAxisFigure` 是否需要默认的y轴上的图形。
  - `mode` 模式，支持 `normal` ， `weak_magnet` 和 `strong_magnet` 。
  - `modeSensitivity` 模式灵敏度，仅 mode 是 `weak_magnet` 时有效。
  - `points` 点信息。
  - `extendData` 自定义扩展数据。
  - `styles` 样式配置。
  - `onDrawStart` 开始绘制事件。
  - `onDrawing` 绘制中事件。
  - `onDrawEnd` 绘制结束事件。
  - `onClick` 点击事件。
  - `onDoubleClick` 双击事件。
  - `onRightClick` 右击事件。
  - `onPressedMoveStart` 按住开始移动事件。
  - `onPressedMoving` 按住移动中事件。
  - `onPressedMoveEnd` 按住移动结束事件。
  - `onMouseEnter` 鼠标移入事件。
  - `onMouseLeave` 鼠标移出事件。
  - `onRemoved` 删除事件。
  - `onSelected` 选中事件。
  - `onDeselected` 取消选中事件。

返回值

`overlayOverlay` 返回 `boolean` 。

## 用法 

### 基本使用 

```ts
import { init } from 'klinecharts';

const chart = init('overrideOverlay-basic-chart');
const paneId = chart.createIndicator({
  name: 'MA',
  calcParams: [5],
  shouldOhlc: false
});

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => {
    chart.applyNewData(dataList);
    const startData = dataList[dataList.length - 50];
    const endData = dataList[dataList.length - 10];
    const id = chart.createOverlay({
      name: 'segment',
      paneId: 'candle_pane',
      points: [
        { timestamp: startData.timestamp, value: startData.high },
        { timestamp: endData.timestamp, value: endData.low }
      ]
    });
    chart.createOverlay({
      name: 'priceLine',
      paneId,
      points: [
        { timestamp: startData.timestamp, value: startData.high },
        { timestamp: endData.timestamp, value: endData.low }
      ]
    });

    chart.overrideOverlay({
      id,
      styles: {
        line: { color: '#D0648A' }
      }
    });
  });
```

### 按名称覆盖属性 

```ts
import { init } from 'klinecharts';

const chart = init('overrideOverlay-name-chart');
const paneId = chart.createIndicator({
  name: 'MA',
  calcParams: [5],
  shouldOhlc: false
});

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => {
    chart.applyNewData(dataList);
    const startData = dataList[dataList.length - 50];
    const endData = dataList[dataList.length - 10];
    chart.createOverlay({
      name: 'segment',
      paneId: 'candle_pane',
      points: [
        { timestamp: startData.timestamp, value: startData.high },
        { timestamp: endData.timestamp, value: endData.low }
      ]
    });
    chart.createOverlay({
      name: 'priceLine',
      paneId: 'candle_pane',
      points: [
        { timestamp: startData.timestamp, value: endData.close }
      ]
    });
    chart.createOverlay({
      name: 'priceLine',
      paneId,
      points: [
        { timestamp: startData.timestamp, value: startData.high },
        { timestamp: endData.timestamp, value: endData.low }
      ]
    });

    chart.overrideOverlay({
      name: 'priceLine',
      styles: {
        line: { color: '#D0648A' }
      }
    });
  });
```

### 按组覆盖属性 

```ts
import { init } from 'klinecharts';

const chart = init('overrideOverlay-groupId-chart');
const paneId = chart.createIndicator({
  name: 'MA',
  calcParams: [5],
  shouldOhlc: false
});

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => {
    chart.applyNewData(dataList);
    const startData = dataList[dataList.length - 50];
    const endData = dataList[dataList.length - 10];
    chart.createOverlay({
      name: 'segment',
      paneId: 'candle_pane',
      groupId: 'group1',
      points: [
        { timestamp: startData.timestamp, value: startData.high },
        { timestamp: endData.timestamp, value: endData.low }
      ]
    });
    chart.createOverlay({
      name: 'priceLine',
      paneId: 'candle_pane',
      points: [
        { timestamp: startData.timestamp, value: endData.close }
      ]
    });
    chart.createOverlay({
      name: 'priceLine',
      paneId,
      groupId: 'group1',
      points: [
        { timestamp: startData.timestamp, value: startData.high },
        { timestamp: endData.timestamp, value: endData.low }
      ]
    });

    chart.overrideOverlay({
      groupId: 'group1',
      styles: {
        line: { color: '#D0648A' }
      }
    });
  });
```

# getOverlays(filter?) 

`getOverlays` 获取覆盖物信息。

## 参考 

```
(
  filter?: {
    id?: string
    name?: string
    groupId?: string
    paneId?: string
  }
) => Overlay[]
```

参数 

- ```
  filter
  ```

   过滤参数。 

  - `id` 覆盖物id。
  - `name` 覆盖物名称。
  - `groupId` 编组id
  - `paneId` 窗口id。

返回值

`getOverlays` 返回 `Overlay[]` 。

## 用法 

### 基本使用 

```ts
import { init } from 'klinecharts';

const chart = init('getOverlays-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => {
    chart.applyNewData(dataList);
    const startData = dataList[dataList.length - 50];
    const endData = dataList[dataList.length - 10];
    chart.createOverlay([
      {
        name: 'segment',
        paneId: 'candle_pane',
        points: [
          { timestamp: startData.timestamp, value: startData.high },
          { timestamp: endData.timestamp, value: endData.low }
        ]
      },
      {
        name: 'priceLine',
        paneId: 'candle_pane',
        points: [
          { timestamp: startData.timestamp, value: startData.close },
        ]
      }
    ]);
    const overlays = chart.getOverlays();
  });
```

# removeOverlay(filter?) 

`removeOverlay` 移除覆盖物。

## 参考 

```
(
  filter?: {
    id?: string
    name?: string
    groupId?: string
    paneId?: string
  }
) => boolean
```

参数 

- ```
  filter
  ```

   过滤参数。 

  - `id` 覆盖物id。
  - `name` 覆盖物名称。
  - `groupId` 编组id
  - `paneId` 窗口id。

返回值

`removeOverlay` 返回 `boolean` 。

## 用法 

### 基本使用 

```ts
import { init } from 'klinecharts';

const chart = init('removeOverlay-basic-chart');
const paneId = chart.createIndicator({
  name: 'MA',
  calcParams: [5],
  shouldOhlc: false
});

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => {
    chart.applyNewData(dataList);
    const startData = dataList[dataList.length - 50];
    const endData = dataList[dataList.length - 10];
    const id = chart.createOverlay({
      name: 'segment',
      paneId: 'candle_pane',
      points: [
        { timestamp: startData.timestamp, value: startData.high },
        { timestamp: endData.timestamp, value: endData.low }
      ]
    });
    chart.createOverlay({
      name: 'priceLine',
      paneId,
      points: [
        { timestamp: startData.timestamp, value: startData.high },
        { timestamp: endData.timestamp, value: endData.low }
      ]
    });

    chart.removeOverlay({ id });
  });
```

### 按名称移除 

```ts
import { init } from 'klinecharts';

const chart = init('removeOverlay-name-chart');
const paneId = chart.createIndicator({
  name: 'MA',
  calcParams: [5],
  shouldOhlc: false
});

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => {
    chart.applyNewData(dataList);
    const startData = dataList[dataList.length - 50];
    const endData = dataList[dataList.length - 10];
    chart.createOverlay({
      name: 'segment',
      paneId: 'candle_pane',
      points: [
        { timestamp: startData.timestamp, value: startData.high },
        { timestamp: endData.timestamp, value: endData.low }
      ]
    });
    chart.createOverlay({
      name: 'priceLine',
      paneId: 'candle_pane',
      points: [
        { timestamp: startData.timestamp, value: endData.close }
      ]
    });
    chart.createOverlay({
      name: 'priceLine',
      paneId,
      points: [
        { timestamp: startData.timestamp, value: startData.high },
        { timestamp: endData.timestamp, value: endData.low }
      ]
    });

    chart.removeOverlay({ name: 'priceLine' });
  });
```

### 按组移除 

```ts
import { init } from 'klinecharts';

const chart = init('removeOverlay-groupId-chart');
const paneId = chart.createIndicator({
  name: 'MA',
  calcParams: [5],
  shouldOhlc: false
});

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => {
    chart.applyNewData(dataList);
    const startData = dataList[dataList.length - 50];
    const endData = dataList[dataList.length - 10];
    chart.createOverlay({
      name: 'segment',
      paneId: 'candle_pane',
      groupId: 'group1',
      points: [
        { timestamp: startData.timestamp, value: startData.high },
        { timestamp: endData.timestamp, value: endData.low }
      ]
    });
    chart.createOverlay({
      name: 'priceLine',
      paneId: 'candle_pane',
      points: [
        { timestamp: startData.timestamp, value: endData.close }
      ]
    });
    chart.createOverlay({
      name: 'priceLine',
      paneId,
      groupId: 'group1',
      points: [
        { timestamp: startData.timestamp, value: startData.high },
        { timestamp: endData.timestamp, value: endData.low }
      ]
    });

    chart.removeOverlay({ groupId: 'group1' });
  });
```

# setPaneOptions(options) 

`setPaneOptions` 设置窗口配置。

## 参考 

```
(
  options?: {
    id?: string
    height?: number
    minHeight?: number
    dragEnabled?: boolean
    order?: number
    state?: 'normal' | 'maximize' | 'minimize'
    axis?: {
      name?: string
      reverse?: boolean
      inside?: boolean
      position?: 'left' | 'right'
      scrollZoomEnabled?: boolean
      gap?: {
        top?: number
        bottom?: number
      }
      createRange?: (params: object) => ({
        from: number
        to: number
        range: number
        realFrom: number
        realTo: number
        realRange: number
        displayFrom: number
        displayTo: number
        displayRange: number
      })
      createTicks?: (params: object) => Array<{
        coord: number
        value: number | string
        text: string
      }>
    }
  }
) => void
```

参数 

- ```
  options
  ```

   窗口配置项。 

  - `id` 窗口id。

  - `height` 高度。

  - `minHeight` 最小高度。

  - `dragEnabled` 是否可以拖拽调整高度。

  - `order` 顺序。

  - `state` 状态，支持 `normal` ， `maximize` 和 `minimize` 。

  - ```
    axis
    ```

     坐标轴配置。 

    - `name` 坐标轴名称。

    - `reverse` 是否反向。

    - `inside` 是否在内部。

    - `position` 位置，支持 `left` 和 `right` 。

    - `scrollZoomEnabled` 是否允许滚动缩放。

    - ```
      gap
      ```

       上下边距配置。 

      - `top` 上边距。
      - `bottom` 下边距。

    - `createRange` 创建轴上取值范围回调方法。如果是x轴此方法无用。

    - `createTicks` 创建分割信息回调方法。

返回值

`setPaneOptions` 返回 `undefined`。

## 用法 

### 基本使用 

```ts
import { init } from 'klinecharts';

const chart = init('setPaneOptions-basic-chart');
const paneId = chart.createIndicator('VOL');

chart.setPaneOptions({
  id: paneId,
  height: 160
})

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });
```

### 不可调整高度 

```ts
import { init } from 'klinecharts';

const chart = init('setPaneOptions-dragEnabled-chart');
const paneId = chart.createIndicator('MACD');

chart.setPaneOptions({
  id: paneId,
  dragEnabled: false
})

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });
```

### 窗口最小化 

```ts
import { init } from 'klinecharts';

const chart = init('setPaneOptions-state-chart');
chart.createIndicator('MACD');

chart.setPaneOptions({
  id: 'candle_pane',
  state: 'minimize'
})

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });
```

### 设置坐标轴基础属性 

```ts
import { init } from 'klinecharts';

const chart = init('setPaneOptions-axis-basic-chart');
chart.createIndicator('MACD');

chart.setPaneOptions({
  id: 'candle_pane',
  axis: {
    name: 'logarithm',
    reverse: true
  }
});

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => {
    chart.applyNewData(dataList);
  });
```

### 坐标轴简单自定义 

```ts
import { init } from 'klinecharts';

const chart = init('setPaneOptions-axis-extension-chart');
chart.createIndicator('MACD');

chart.setPaneOptions({
  id: 'candle_pane',
  axis: {
    createTicks: ({ defaultTicks }) => {
      return defaultTicks.map(
        ({ coord, value, text }) => ({ coord, value, text: `$${text}` })
      )
    }
  }
});

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => {
    chart.applyNewData(dataList);
  });
```

# getPaneOptions(id?) 

`getPaneOptions` 获取图表窗口配置。

## Reference 

```
(id?: string) => PaneOptions | null | Array<PaneOptions>
```

参数 

`id` 窗口id。

返回值

`getPaneOptions` 返回 `PaneOptions` 或者 `null` 或者 `Array<PaneOptions>` 。

## 用法 

### 基本使用 

```ts
import { init } from 'klinecharts';

const chart = init('getPaneOptions-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

const options = chart.getPaneOptions();

```

# setZoomEnabled(enabled) 

`setZoomEnabled` 设置是否可以缩放。

## 参考 

```
(enabled: boolean) => void
```

参数 

- `enabled` 是否可以缩放。

返回值

`setZoomEnabled` 返回 `undefined` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('setZoomEnabled-chart');

chart.setZoomEnabled(false);

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

```

# isZoomEnabled() 

`isZoomEnabled` 是否可以缩放。

## 参考 

```
() => boolean
```

参数 

`isZoomEnabled` 不接收任何参数。

返回值

`isZoomEnabled` 返回 `boolean` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('isZoomEnabled-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

const enabled = chart.isZoomEnabled();

```

# setScrollEnabled(enabled) 

`setScrollEnabled` 设置是否可以滚动。

## 参考 

```
(enabled: boolean) => void
```

参数 

- `enabled` 是否可以滚动。

返回值

`setScrollEnabled` 返回 `undefined` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('setScrollEnabled-chart');

chart.setScrollEnabled(false);

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

```

# isScrollEnabled() 

`isZoomEnabled` 是否可以滚动。

## 参考 

```
() => boolean
```

参数 

`isScrollEnabled` 不接收任何参数。

返回值

`isScrollEnabled` 返回 `boolean` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('isScrollEnabled-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

const enabled = chart.isScrollEnabled();

```

# scrollByDistance(distance, animationDuration?) 

`scrollByDistance` 滚动指定的距离。

## 参考 

```
(distance: number, animationDuration?: number) => void
```

参数 

- `distance` 滚动距离。
- `animationDuration` 动画持续时间，如果小于等于0，则无动画。

返回值

`scrollByDistance` 返回 `undefined` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('scrollByDistance-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

setTimeout(() => {
  chart.scrollByDistance(200, 200);
}, 5000)
```

# scrollToRealTime(animationDuration?) 

`scrollToRealTime` 滚动最新数据的位置。

## 参考 

```
(animationDuration?: number) => void
```

参数 

- `animationDuration` 动画持续时间，如果小于等于0，则无动画。

返回值

`scrollToRealTime` 返回 `undefined` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('scrollToRealTime-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

setTimeout(() => {
  chart.scrollToRealTime(200);
}, 5000)
```

# scrollToDataIndex(dataIndex, animationDuration?) 

`scrollToDataIndex` 滚动图表最右侧到指定数据索引位置。

## 参考 

```
(dataIndex: number, animationDuration?: number) => void
```

参数 

- `dataIndex` 数据索引。
- `animationDuration` 动画持续时间，如果小于等于0，则无动画。

返回值

`scrollToDataIndex` 返回 `undefined` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('scrollToDataIndex-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

setTimeout(() => {
  chart.scrollToDataIndex(chart.getDataList().length - 100, 200);
}, 5000)
```

# scrollToTimestamp(timestamp, animationDuration?) 

`scrollToTimestamp` 滚动图表最右侧到指定的时间戳。

## 参考 

```
(timestamp: number, animationDuration?: number) => void
```

参数 

- `timestamp` 时间戳。
- `animationDuration` 动画持续时间，如果小于等于0，则无动画。

返回值

`scrollToTimestamp` 返回 `undefined` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('scrollToTimestamp-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

setTimeout(() => {
  const dataList = chart.getDataList()
  chart.scrollToTimestamp(dataList[dataList.length - 100].timestamp, 200);
}, 5000)
```

# zoomAtCoordinate(scale, coordinate?, animationDuration?) 

`zoomAtCoordinate` 在指定坐标点缩放。

## 参考 

```
(
  scale: number,
  coordinate?: {
    x: number
    y: number
  }, 
  animationDuration?: number
) => void
```

参数 

- `scale` 缩放比例

- ```
  coordinate
  ```

   坐标点。 

  - `x` 横坐标。
  - `y` 纵坐标。

- `animationDuration` 动画持续时间，如果小于等于0，则无动画。

返回值

`zoomAtCoordinate` 返回 `undefined` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('zoomAtCoordinate-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

setTimeout(() => {
  chart.zoomAtCoordinate(0.8, { x: 150, y: 150 }, 200);
}, 5000)
```

# zoomAtDataIndex(scale, dataIndex, animationDuration?) 

`zoomAtDataIndex` 在指定数据索引位置缩放。

## 参考 

```
(
  scale: number,
  dataIndex: number, 
  animationDuration?: number
) => void
```

参数 

- `scale` 缩放比例
- `dataIndex` 数据索引。
- `animationDuration` 动画持续时间，如果小于等于0，则无动画。

返回值

`zoomAtCoordinate` 返回 `undefined` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('zoomAtDataIndex-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

setTimeout(() => {
  chart.zoomAtDataIndex(0.8, chart.getDataList().length - 50, 200);
}, 5000)
```

# zoomAtTimestamp(scale, timestamp, animationDuration?) 

`zoomAtTimestamp` 在指定时间戳位置缩放。

## 参考 

```
(
  scale: number,
  timestamp: number, 
  animationDuration?: number
) => void
```

参数 

- `scale` 缩放比例
- `timestamp` 时间戳
- `animationDuration` 动画持续时间，如果小于等于0，则无动画。

返回值

`zoomAtTimestamp` 返回 `undefined` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('zoomAtTimestamp-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

setTimeout(() => {
  const dataList = chart.getDataList();
  chart.zoomAtTimestamp(
    0.8,
    dataList[dataList.length - 50].timestamp,
    200
  );
}, 5000)
```

# convertToPixel(value, finder?) 

`convertToPixel` 将值转换成坐标。

## 参考 

```
(
  value: {
    dataIndex?: number
    timestamp?: number
    value?: number
  } | Array<{
    dataIndex?: number
    timestamp?: number
    value?: number
  }>,
  finder?: {
    paneId?: string
    absolute?: boolean
  }
) => { x: number?, y?: number } | Array<{ x?: number, y?: number }>
```

参数 

- ```
  value
  ```

   需要转换的值，可以是当个对象，也可以是数组。 

  - `dataIndex` 数据索引，如果 `dataIndex` 和 `timestamp` 同时存在，则依据索引转换。
  - `timestamp` 时间戳。
  - `value` 对应y轴的值。

- ```
  finder
  ```

   过滤条件。 

  - `paneId` 窗口id。
  - `absolute` 是否是绝对坐标，只作用于y轴。

返回值

`convertToPixel` 返回 `{ x?: number, y?: number }` 或者 `Array<{ x?: number, y?: number }>` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('convertToPixel-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => {
    chart.applyNewData(dataList);
    const data = dataList[dataList.length - 20];
    const coordinates = chart.convertToPixel(
      [{ timestamp: data.timestamp, value: data.high }],
      { paneId: 'candle_pane', absolute: false }
    );
  });
```

# convertFromPixel(coordinate, finder?) 

`convertFromPixel` 将坐标转换成值。

## 参考 

```
(
  coordinate: {
    x?: number
    y?: number
  } | Array<{
    x?: number
    y?: number
  },
  finder?: {
    paneId?: string
    absolute?: boolean
  }
) => {
    dataIndex?: number
    timestamp?: number
    value?: number
  } | Array<{
    dataIndex?: number
    timestamp?: number
    value?: number
  }>
```

参数 

- ```
  coordinate
  ```

   需要转换的坐标，可以是当个对象，也可以是数组。 

  - `x` 横坐标值。
  - `y` 纵坐标值。

- ```
  finder
  ```

   过滤条件。 

  - `paneId` 窗口id。
  - `absolute` 是否是绝对坐标，只作用于y轴。

返回值

`convertFromPixel` 返回 `{ timestamp?: number, dataIndex?: number, value?: number }` 或者 `Array<{ timestamp?: number, dataIndex?: number, value?: number }>` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('convertFromPixel-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => {
    chart.applyNewData(dataList);
    const points = chart.convertFromPixel(
      [{ x: 200, y: 200 }],
      { paneId: 'candle_pane', absolute: false }
    );
  });
```

# executeAction(type, data) 

`executeAction` 执行图表动作。

## 参考 

```
(
   type: 'onCrosshairChange',
   data: unknown
) => void
```

参数 

- `type` 类型，仅支持 `onCrosshairChange` 。
- `data` 数据。

返回值

`executeAction` 返回 `undefined` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('executeAction-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => {
    chart.applyNewData(dataList);
    chart.executeAction(
      'onCrosshairChange',
      { x: 200, y: 200, paneId: 'candle_pane' }
    );
  });
```

# subscribeAction(type, cb) 

`subscribeAction` 订阅图表动作。

## 参考 

```
(
  type: 'onZoom' |
    'onScroll' |
    'onVisibleRangeChange' |
    'onCandleTooltipFeatureClick' |
    'onCrosshairChange' |
    'onCandleBarClick' |
    'onPaneDrag',
  cb: (data: unknown) => void
) => void
```

参数 

- `type` 类型，支持 `onZoom` ， `onScroll` ， `onVisibleRangeChange` ， `onCandleTooltipFeatureClick` ， `onCrosshairChange` ， `onCandleBarClick` 和 `onPaneDrag` 。
- `cb` 回调方法。

返回值

`subscribeAction` 返回 `undefined` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('subscribeAction-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => {
    chart.applyNewData(dataList);
  });

chart.subscribeAction(
  'onCrosshairChange',
  (data) => {}
);
```

# unsubscribeAction(type, cb?) 

`unsubscribeAction` 取消订阅图表动作。

## 参考 

```
(
  type: 'onZoom' |
    'onScroll' |
    'onVisibleRangeChange' |
    'onCandleTooltipFeatureClick' |
    'onCrosshairChange' |
    'onCandleBarClick' |
    'onPaneDrag',
  cb: (data: unknown) => void
) => void
```

参数 

- `type` 类型，支持 `onZoom` ， `onScroll` ， `onVisibleRangeChange` ， `onCandleTooltipFeatureClick` ， `onIndicatorTooltipFeatureClick` ， `onCrosshairFeatureClick` ， `onCrosshairChange` ， `onCandleBarClick` 和 `onPaneDrag` 。

- `cb` 订阅时的回调方法，缺省则取消当前类型所有。

返回值

`unsubscribeAction` 返回 `undefined` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('subscribeAction-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => {
    chart.applyNewData(dataList);
  });

chart.unsubscribeAction('onCrosshairChange');

```

# getConvertPictureUrl(includeOverlay?, type?, backgroundColor?) 

`getConvertPictureUrl` 获取图表转换成图片后的图片url。

## 参考 

```
(
  includeOverlay?: boolean,
  type?: 'png' | 'jpeg' | 'bmp',
  backgroundColor?: string
) => string
```

参数 

- `includeOverlay` 是否需要包含浮层。
- `type` 转换后的图片类型，支持 `png` ， `jpeg` 和 `bmp` ，默认为 `jpeg` 。
- `backgroundColor` 背景色，默认为 `#FFFFFF` 。

返回值

`getConvertPictureUrl` 返回 `string` 。

## 用法 

### 基本使用 

```ts
import { init } from 'klinecharts';

const chart = init('getConvertPictureUrl-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

const url = chart.getConvertPictureUrl(true, 'png', '#FFFFFF');

```

# resize() 

`resize` 调整图表尺寸。

注意

总是会填充容器大小，此方法会重新计算整个图表各个模块的大小，频繁调用可能会影响到性能，调用请谨慎。

## 参考 

```
() => void
```

参数 

`resize` 不接收任何参数。

返回值

`resize` 返回 `undefined` 。

## 用法 

### 基本用法 

```ts
import { init } from 'klinecharts';

const chart = init('resize-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

chart.resize();

```

