# 日志

## 10.0.0-alpha6 

```
2025-06-12
```

- 👉 图表api `init(ds, options)` 中的 `options.customApi` 变更为 `options.formatter` ， `formatDate` 参数变更为对象。

# init(ds, options?) 

`init` 用于初始化一个图表。

提示

调用时，需要等待容器 `dom` 准备完成之后。

## 参考 

```
(
  ds: string | HTMLElement,
  options?: {
    layout?: Array<{
      type: 'candle' | 'indicator' | 'xAxis'
      content?: Array<Indicator | string>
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
    }>
    locale?: string
    styles?: string | Styles
    timezone?: string
    formatter?: {
      formatDate?: (params: {
        dateTimeFormat: Intl.DateTimeFormat
        timestamp: number
        template: string
        type: 'tooltip' | 'crosshair' | 'xAxis'
      }) => string
      formatBigNumber?: (value: string | number) => string
    }
    thousandsSeparator?: {
      sign?: string
      format: (value: number | string) => string
    }
    decimalFold?: {
      threshold?: number
      format?: (value: number | string) => string
    }
  }
) => Chart
```

### 参数 

- `ds` 容器，可以是dom元素或者元素id。

- ```
  options
  ```

   可选配置项。 

  - ```
    layout
    ```

     自定义布局，是一个数组。 

    - `type` 窗口类型，支持 `candle` ，`indicator` 和 `xAxis` 。

    - `content` 窗口内容，仅仅支持指标。

    - ```
      options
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

        - `createRange` 创建轴上取值范围回调方法。如果是x轴此方法无用。

        - `createTicks` 创建分割信息回调方法。

  - `locale` 语言，内置支持 `zh-CN` 和 `en-US` 。

  - `timezone` 时区名，如 `Asia/Shanghai` ，如果不设置会自动获取本机时区，时区对应名字列表请参阅 [时区列表](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones#List) 。

  - `styles` 可以是通过 `klinecharts.registerStyles` 注册的样式名，也可以是 `Styles` ， `Styles` 详情参阅 [样式](https://klinecharts.com/guide/styles) ，支持增量。

  - ```
    formatter
    ```

     一些格式化api。 

    - `formatDate` 格式化日期。
    - `formatBigNumber` 格式化大的数字，如1000转换成1k，1000000转换为1M等。

  - ```
    thousandsSeparator
    ```

     千分符配置。 

    - `sign` 标识符。
    - `format` 自定义格式化方法。

  - ```
    decimalFold
    ```

     小数 0 折叠配置。 

    - `threshold` 折叠阈值。
    - `format` 自定义格式化方法。

### 返回值 

`init` 返回一个图表实例对象 `Chart`。

## 用法 

### 基本使用 

```ts
import { init } from 'klinecharts'

const chart = init('init-basic-chart')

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



### 自定义布局 

```ts
import { init } from 'klinecharts'

const chart = init('init-layout-chart', {
  layout: [
    {
      type: 'candle',
      content: ['MA', { name: 'EMA', calcParams: [10, 30] }],
      options: { order: Number.MIN_SAFE_INTEGER }
    },
    { type: 'indicator', content: ['VOL'], options: { order: 10 } },
    { type: 'xAxis', options: { order: 9 } }
  ]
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

### 内置语言 

```ts
import { init } from 'klinecharts'

const chart = init(
  'init-locale-built-in-chart',
  { locale: 'zh-CN' }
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

### 自定义扩展语言 

```ts
import { init, registerLocale } from 'klinecharts'

registerLocale('zh-TW', {
  time: '時間：',
  open: '開：',
  high: '高：',
  low: '低：',
  close: '收：',
  volume: '量：',
  second: '秒',
  minute: '分鐘',
  hour: '小時',
  day: '天',
  week: '週',
  month: '月',
  year: '年'
})

const chart = init(
  'init-locale-extension-chart',
  { locale: 'zh-TW' }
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

### 设置时区 

```ts
import { init } from 'klinecharts'

const chart = init(
  'init-timezone-chart',
  { timezone: 'Europe/Berlin' }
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

### 内置样式模版 

```ts
import { init } from 'klinecharts'

const chart = init(
  'init-styles-built-in-chart',
  { styles: 'light' }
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

### 自定义样式模版 

```ts
import { init, registerStyles } from 'klinecharts'

registerStyles('customTheme', {
  candle: {
    bar: {
      upColor: '#2b821d',
      upBorderColor: '#2b821d',
      upWickColor: '#2b821d',
      downColor: '#c12e34',
      downBorderColor: '#c12e34',
      downWickColor: '#c12e34'
    }
  }
})

const chart = init(
  'init-styles-extension-chart',
  { styles: 'customTheme' }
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

### 样式直接覆盖 

```ts
import { init } from 'klinecharts'

const chart = init(
  'init-styles-override-chart',
  {
    styles: {
      candle: {
        bar: {
          upColor: '#8fd3e8',
          upBorderColor: '#8fd3e8',
          upWickColor: '#8fd3e8',
          downColor: '#edafda',
          downBorderColor: '#edafda',
          downWickColor: '#edafda'
        }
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

### 自定义时间显示 

```ts
import { init, utils } from 'klinecharts'

const chart = init(
  'init-formatDate-chart',
  {
    formatter: {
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

### 自定义大数字显示 

```ts
import { init } from 'klinecharts'

const chart = init(
  'init-formatBigNumber-chart',
  {
    formatter: {
      formatBigNumber: value => {
        const v = +value
        if (typeof v === 'number') {
          if (v > 10000) {
            return `${+((v / 10000).toFixed(3))}万`
          }
        }
        return `${value}`
      }
    }
  }
)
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

### 不显示千分符 

```ts
import { init } from 'klinecharts'

const chart = init(
  'init-thousandsSeparator-none-chart',
  { thousandsSeparator: { sign: '' } }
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

### 自定义千分符显示 

```ts
import { init } from 'klinecharts'

const chart = init(
  'init-thousandsSeparator-format-chart',
  {
    thousandsSeparator: {
      format: value => {
        const sign = '.'
        const v = `${value}`
        if (v.includes('.')) {
          const arr = v.split('.')
          return `${arr[0].replace(/(\d)(?=(\d{3})+$)/g, $1 => `${$1}${sign}`)},${arr[1]}`
        }
        return v.replace(/(\d)(?=(\d{3})+$)/g, $1 => `${$1}${sign}`)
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

### 小数 0 不折叠 

```ts
import { init } from 'klinecharts'

const chart = init(
  'init-decimalFold-none-chart',
  { decimalFold: { threshold: 1000 } }
)

chart.setSymbol({ ticker: 'TestSymbol', pricePrecision: 10 })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline2.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

```

### 小数 0 折叠自定义显示 

```ts
import { init } from 'klinecharts'

const subscriptNumbers = {
  0: '₀',
  1: '₁',
  2: '₂',
  3: '₃',
  4: '₄',
  5: '₅',
  6: '₆',
  7: '₇',
  8: '₈',
  9: '₉'
}

const chart = init(
  'init-decimalFold-format-chart',
  {
    decimalFold: {
      format: value => {
        const vl = `${value}`
        const reg = /\.0{3,}[1-9][0-9]*$/
        if (reg.test(vl)) {
          const result = vl.split('.')
          const lastIndex = result.length - 1
          const v = result[lastIndex]
          const match = /0*/.exec(v)
          if (match) {
            const count = `${match[0].length}`
            result[lastIndex] = v.replace(/0*/, `0${count.replace(/\d/, $1 => subscriptNumbers[$1] ?? '')}`)
            return result.join('.')
          }
        }
        return vl
      }
    }
  }
)

chart.setSymbol({ ticker: 'TestSymbol', pricePrecision: 10 })
chart.setPeriod({ span: 1, type: 'day' })
chart.setDataLoader({
  getBars: ({
    callback
  }) => {
    fetch('https://klinecharts.com/datas/kline2.json')
      .then(res => res.json())
      .then(dataList => {
        callback(dataList)
      })
  }
})

```



# dispose(dcs)  销毁一个图表

`dispose` 用于销毁一个图表。

## 参考 

```
(dcs: HTMLElement | Chart | string) => void
```

### 参数 

- `dcs` 图表实例，`dom` 元素或者 `dom` 元素id。

### 返回值 

`dispose` 返回 `undefined` 。

## 用法 

### 基本使用 

```ts
import { init, dispose } from 'klinecharts';

const chart = init('dispose-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => {
    chart.applyNewData(dataList);
  });

dispose('dispose-chart');
```

# 3、version()  获取图表的版本

`version` 获取图表的版本。

## 参考 

```
() => string
```

### 参数 

`version` 不接收任何参数。

### 返回值 

`version` 返回 `string` 。

## 用法 

### 基本使用 

```ts
import { version } from 'klinecharts';

const v = version();
```

# 4、registerLocale(locale, locales)  扩展多语言

`registerLocale` 用于扩展多语言。

## 参考 

```ts
(
  locale: string,
  locales: {
    time: string
    open: string
    high: string
    low: string
    close: string
    volume: string
    change: string
    turnover: string
  }
) => void
```

### 参数 

- `locale` 扩展语言名称。
- `locales` 语言配置。

### 返回值 

`registerLocale` 返回 `undefined` 。

## 用法 

### 初始化时使用 

```ts
import { init, registerLocale } from 'klinecharts';

registerLocale('ru-RU', {
  time: 'Время: ',
  open: 'Открой.: ',
  high: 'Высокий: ',
  low: 'Низкий: ',
  close: 'Б: ',
  volume: 'Объем: '
})

const chart = init(
  'init-locale-extension-chart',
  { locale: 'ru-RU' }
)

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

```

### 动态设置 

```ts
import { init, registerLocale } from 'klinecharts';

registerLocale('ru-RU', {
  time: 'Время: ',
  open: 'Открой.: ',
  high: 'Высокий: ',
  low: 'Низкий: ',
  close: 'Б: ',
  volume: 'Объем: '
})

const chart = init('setLocale-extension-chart');
chart.setLocale('ru-RU');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

```

# 5、getSupportedLocales()  获取目前图表支持的多语言列表

`getSupportedLocales` 获取目前图表支持的多语言列表。

## 参考 

```
() => string[]
```

### 参数 

`getSupportedLocales` 不接收任何参数。

### 返回值 

`getSupportedLocales` 返回 `string` 数组 。

## 用法 

### 基本使用 

```ts
import { getSupportedLocales } from 'klinecharts';

const supports = getSupportedLocales();
```

# 6、registerStyles(name, styles)  扩展样式模版

`registerStyles` 用于扩展样式模版。

## 参考 

```
(
  name: string,
  styles: Styles
) => void
```

### 参数 

- `name` 样式模板名。
- `styles` 样式配置。详情参阅 [样式](https://klinecharts.com/guide/styles) ，支持增量。

### 返回值 

`registerStyles` 返回 `undefined` 。

## 用法 

### 初始化时使用 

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

const chart = init(
  'init-styles-extension-chart',
  { styles: 'customTheme' }
);

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

```

### 动态设置 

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

# 7、getSupportedFigures()  获取目前图表支持的基础图形列表

`getSupportedFigures` 获取目前图表支持的基础图形列表。

## 参考 

```
() => string[]
```

### 参数 

`getSupportedFigures` 不接收任何参数。

### 返回值 

`getSupportedFigures` 返回 `string` 数组。

## 用法 

### 基本使用 

```ts
import { getSupportedFigures } from 'klinecharts';

const supports = getSupportedFigures();
```

# getFigureClass(name)  获取基础图形对象

`getFigureClass` 获取基础图形对象。

## 参考 

```
(name: string) => Figure
```

### 参数 

- `name` 基础图形名称。

### 返回值 

`getSupportedFigures` 返回一个基础图形 `Figure` 。

## 用法 

### 基本使用 

```ts
import { getFigureClass } from 'klinecharts';

const Figure = getFigureClass('rect');
new Figure({
  name: 'rect',
  attrs: { x: 10, y: 10, width: 100, height: 100 },
  styles: { color: 'red' }
}).draw(ctx);
```

# registerIndicator(indicator)  自定义指标

`registerIndicator` 用于自定义指标。

## 参考 

```ts
(
  indicator: {
    name: string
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
    calc: (kLineDataList: KLineData[], indicator: Indicator) => unknown[] | Promise<unknown[]>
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
         type?: 'path' | 'iconFont'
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
    onClick?: (params: object) => void
    onDataStateChange?: (params: object) => void
  }
) => void
```

### 参数 

- ```
  indicator
  ```

   指标配置。 

  - `name` 名称，用于创建或者修改的唯一标识。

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

  - ~~`onClick` 点击事件。~~

  - `onDataStateChange` 数据变化回调通知。

### 返回值 

`registerIndicator` 返回 `undefined` 。

## 用法 

### 基本使用 

```ts
import { init, registerIndicator } from 'klinecharts';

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
});

const chart = init('custom-indicator-basic-chart');

chart.createIndicator('customIndicatorBasic');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

```

### 使用自定义基础图形 

```ts
import { init, registerFigure, registerIndicator } from 'klinecharts';

registerFigure({
  name: 'diamond',
  draw: (ctx, attrs, styles) => {
    const { x, y, width, height } = attrs;
    const { color } = styles;
    ctx.beginPath();
    ctx.moveTo(x - width / 2, y);
    ctx.lineTo(x, y - height / 2);
    ctx.lineTo(x + width / 2, y);
    ctx.lineTo(x, y + height / 2);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  },
  checkEventOn: (coordinate, attrs) => {
    const { x, y } = coordinate;
    const { width, height } = attrs;
    return Math.abs(x * height) + Math.abs(y * width) <= width * height / 2;
  }
});

registerIndicator({
  name: 'customIndicatorCustomFigure',
  figures: [{
    key: 'close',
    type: 'diamond',
    attrs: ({ coordinate, barSpace }) => {
      return {
        x: coordinate.current.x,
        y: coordinate.current.close,
        width: barSpace.gapBar,
        height: barSpace.gapBar
      }
    },
    styles: () => ({ color: '#a0a7e6' })
  }],
  calc: dataList => dataList
});

const chart = init('custom-figure-custom-indicator-chart');

chart.createIndicator('customIndicatorCustomFigure')

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

```

### 自定义的提示信息 

```ts
import { init, registerIndicator } from 'klinecharts';

registerIndicator({
  name: 'customIndicatorTooltip',
  shortName: 'Tooltip',
  series: 'price',
  figures: [{
    key: 'close',
    title: 'close: ',
    type: 'line'
  }],
  calc: dataList => dataList.map(data => ({ close: data.close })),
  createTooltipDataSource: ({ indicator, crosshair }) => {
    const result = indicator.result;
    const data = result[crosshair.dataIndex];
    if (data) {
      return {
        legends: [
          { title: 'CLOSE: ', value: data.close },
          { title: 'random: ', value: Math.round(Math.random() * 10) }
        ]
      };
    }
    return {};
  }
});

const chart = init('custom-indicator-tooltip-chart');

chart.createIndicator('customIndicatorTooltip');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

```

### 自定义绘制 

```ts
import { init, registerIndicator, getFigureClass } from 'klinecharts';

registerIndicator({
  name: 'customIndicatorDraw',
  shortName: 'Volume',
  zLevel: -1,
  figures: [],
  calc: dataList => dataList.map(data => ({ volume: data.volume, close: data.close, open: data.open })),
  createTooltipDataSource: ({ indicator, crosshair }) => {
    const result = indicator.result;
    const data = result[crosshair.dataIndex];
    if (data) {
      const color = data.open < data.close ? 'rgb(224, 152, 199)' : 'rgb(143, 211, 232)';
      return {
        legends: [
          { title: '', value: { text: data.volume, color } },
        ]
      };
    }
    return {};
  },
  draw: ({ ctx, chart, indicator, bounding, xAxis }) => {
    const { realFrom, realTo } = chart.getVisibleRange();
    const { gapBar, halfGapBar } = chart.getBarSpace()
    const { result } = indicator;
    let maxVolume = 0;
    for (let i = realFrom; i < realTo; i++) {
      const data = result[i];
      if (data) {
        maxVolume = Math.max(maxVolume, data.volume);
      }
    }
    const totalHeight = bounding.height * 0.4;
    const Rect = getFigureClass('rect');
    for (let i = realFrom; i < realTo; i++) {
      const data = result[i];
      if (data) {
        const height = Math.round(data.volume / maxVolume * totalHeight);
        const color = data.open < data.close ? 'rgba(224, 152, 199, 0.6)' : 'rgba(143, 211, 232, 0.6)';
        new Rect({
          name: 'rect',
          attrs: {
            x: xAxis.convertToPixel(i) - halfGapBar,
            y: bounding.height - height,
            width: gapBar,
            height
          },
          styles: { color }
        }).draw(ctx);
      }
    }
    return true;
  }
});

const chart = init('custom-indicator-draw-chart');

chart.createIndicator('customIndicatorDraw', false, { id: 'candle_pane' });

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

```

# getSupportedIndicators()  获取目前图表支持的指标列表

`getSupportedIndicators` 获取目前图表支持的指标列表。

## 参考 

```
() => string[]
```

### 参数 

`getSupportedIndicators` 不接收任何参数。

### 返回值 

`getSupportedIndicators` 返回 `string` 数组 。

## 用法 

### 基本使用 

```ts
import { getSupportedIndicators } from 'klinecharts';

const supports = getSupportedIndicators();
```

# 11、registerOverlay(overlay)  自定义覆盖物

`registerOverlay` 用于自定义覆盖物。

## 参考 

```
(
  overlay: {
    name: string
    totalStep?: number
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
    createPointFigures?: (params: object) => {
      key?: string
      type: string
      attrs: any | any[]
      styles?: any
      ignoreEvent?: boolean |
        Array<
          'onClick' |
          'onDoubleClick' |
          'onRightClick' |
          'onPressedMoveStart' |
          'onPressedMoving' |
          'onPressedMoveEnd' |
          'onMouseEnter' |
          'onMouseLeave' |
          'onSelected' |
          'onDeselected'
        >
    } | Array<{
      key?: string
      type: string
      attrs: any | any[]
      styles?: any
      ignoreEvent?: boolean |
        Array<
          'onClick' |
          'onDoubleClick' |
          'onRightClick' |
          'onPressedMoveStart' |
          'onPressedMoving' |
          'onPressedMoveEnd' |
          'onMouseEnter' |
          'onMouseLeave' |
          'onSelected' |
          'onDeselected'
        >
    }>
    createXAxisFigures?: (params: object) => {
      key?: string
      type: string
      attrs: any | any[]
      styles?: any
      ignoreEvent?: boolean |
        Array<
          'onClick' |
          'onDoubleClick' |
          'onRightClick' |
          'onPressedMoveStart' |
          'onPressedMoving' |
          'onPressedMoveEnd' |
          'onMouseEnter' |
          'onMouseLeave' |
          'onSelected' |
          'onDeselected'
        >
    } | Array<{
      key?: string
      type: string
      attrs: any | any[]
      styles?: any
      ignoreEvent?: boolean |
        Array<
          'onClick' |
          'onDoubleClick' |
          'onRightClick' |
          'onPressedMoveStart' |
          'onPressedMoving' |
          'onPressedMoveEnd' |
          'onMouseEnter' |
          'onMouseLeave' |
          'onSelected' |
          'onDeselected'
        >
    }>
    createYAxisFigures?: (params: object) => {
      key?: string
      type: string
      attrs: any | any[]
      styles?: any
      ignoreEvent?: boolean |
        Array<
          'onClick' |
          'onDoubleClick' |
          'onRightClick' |
          'onPressedMoveStart' |
          'onPressedMoving' |
          'onPressedMoveEnd' |
          'onMouseEnter' |
          'onMouseLeave' |
          'onSelected' |
          'onDeselected'
        >
    } | Array<{
      key?: string
      type: string
      attrs: any | any[]
      styles?: any
      ignoreEvent?: boolean |
        Array<
          'onClick' |
          'onDoubleClick' |
          'onRightClick' |
          'onPressedMoveStart' |
          'onPressedMoving' |
          'onPressedMoveEnd' |
          'onMouseEnter' |
          'onMouseLeave' |
          'onSelected' |
          'onDeselected'
        >
    }>
    performEventPressedMove?: (params: object) => void
    performEventMoveForDrawing?: (params: object) => void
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
) => void
```

### 参数 

- ```
  overlay
  ```

   覆盖物配置。 

  - `name` 名称，用于创建或者修改的唯一标识。
  - `totalStep` 总的实现步骤。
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
  - `createPointFigures` 创建点对应的图形。
  - `createXAxisFigures` 创建x轴上的图形。
  - `createYAxisFigures` 创建y轴上的图形。
  - `performEventPressedMove` 按住移动事件特殊处理方法。
  - `performEventMoveForDrawing` 移动事件过程中特殊处理方法。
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

`registerOverlay` 返回 `undefined` 。

## 用法 

### 基本使用 

```ts
import { init, registerOverlay } from 'klinecharts';

registerOverlay({
  name: 'customOverlayBasic',
  totalStep: 2,
  createPointFigures: ({ coordinates }) => {
    return {
      type: 'rect',
      attrs: {
        x: coordinates[0].x,
        y: coordinates[0].y,
        width: 50,
        height: 50
      }
    }
  }
});

const chart = init('custom-overlay-basic-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => {
    chart.applyNewData(dataList);
    const data = dataList[dataList.length - 10];
    chart.createOverlay({
      name: 'customOverlayBasic',
      points: [{ timestamp: data.timestamp, value: data.close }]
    })
  });

```

### 使用自定义基础图形 

```ts
import { init, registerFigure, registerOverlay } from 'klinecharts';

registerFigure({
  name: 'diamond',
  draw: (ctx, attrs, styles) => {
    const { x, y, width, height } = attrs;
    const { color } = styles;
    ctx.beginPath();
    ctx.moveTo(x - width / 2, y);
    ctx.lineTo(x, y - height / 2);
    ctx.lineTo(x + width / 2, y);
    ctx.lineTo(x, y + height / 2);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  },
  checkEventOn: (coordinate, attrs) => {
    const { x, y } = coordinate;
    const { width, height } = attrs;
    return Math.abs(x * height) + Math.abs(y * width) <= width * height / 2;
  }
});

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
});

const chart = init('custom-figure-custom-overlay-chart');

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => {
    chart.applyNewData(dataList);
    const data = dataList[dataList.length - 10];
    chart.createOverlay({
      name: 'customOverlayCustomFigure',
      points: [{ timestamp: data.timestamp, value: data.close }]
    })
  });

```

# 12、getSupportedOverlays()  获取目前图表支持的覆盖物列表

`getSupportedOverlays` 获取目前图表支持的覆盖物列表。

## 参考 

```
() => string[]
```

### 参数 

`getSupportedOverlays` 不接收任何参数。

### 返回值 

`getSupportedOverlays` 返回 `string` 数组。

## 用法 

### 基本使用 

```ts
import { getSupportedOverlays } from 'klinecharts';

const supports = getSupportedOverlays();
```

# 13、registerXAxis(xAxis)  扩展 x 轴

`registerXAxis` 用于扩展 x 轴。

## 参考 

```
(
  xAxis: {
    name: string
    scrollZoomEnabled?: boolean
    createTicks?: (params: object) => Array<{
      coord: number
      value: number | string
      text: string
    }>
  }
) => void
```

### 参数 

- ```
  xAxis
  ```

   x轴配置。 

  - `name` 名称，用于创建或者修改的唯一标识。
  - `scrollZoomEnabled` 是否在轴上可以滚动缩放。
  - `createTicks` 创建分割信息回调方法。

### 返回值 

`registerXAxis` 返回 `undefined` 。

## 用法 

### 基本使用 

```ts
import { init, registerXAxis } from 'klinecharts';

registerXAxis({
  name: 'customXAxis',
  createTicks: ({ defaultTicks }) => {
    return defaultTicks.map(({ coord, value }) => {
      const date = new Date(value)
      const year = date.getFullYear()
      const month = `${date.getMonth() + 1}`.padStart(2, '0')
      const day = `${date.getDate()}`.padStart(2, '0')
      return {
        coord,
        value,
        text: `${day}/${month}/${year}`
      }
    })
  }
});

const chart = init(
  'custom-x-axis-chart',
  {
    layout: [
      {
        type: 'xAxis',
        options: {
          order: 1000,
          axis: {
            name: 'customXAxis',
          }
        }
      }
    ]
  }
);

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

```

# 14、registerYAxis(yAxis)  扩展 y 轴

`registerYAxis` 用于扩展 y 轴。

## 参考 

```
(
  yAxis: {
    name: string
    reverse?: boolean
    inside?: boolean
    position?: 'left' | 'right'
    scrollZoomEnabled?: boolean
    gap?: {
      top?: number
      bottom?: number
    }
    valueToRealValue?: (value: number, params: object) => number
    realValueToDisplayValue?: (value: number, params: object) => number
    displayValueToRealValue?: (value: number, params: object) => number
    realValueToValue?: (value: number, params: object) => number
    displayValueToText?: (value: number, precision: number) => string
    minSpan?: (precision: number) => number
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
) => void
```

### 参数 

- ```
  yAxis
  ```

   y轴配置。 

  - `name` 名称，用于创建或者修改的唯一标识。

  - `reverse` 是否是反置。

  - `inside` 是否在内部。

  - `position` 位置，支持 `left` 和 `right` 。

  - `scrollZoomEnabled` 是否在轴上可以滚动缩放。

  - ```
    gap
    ```

     间隙。 

    - `top` 顶部间隙，当值在 0 和 1 之间时，将作为百分比。
    - `bottom` 底部间隙，当值在 0 和 1 之间时，将作为百分比。

  - `valueToRealValue` 值转换成真实值回调方法。

  - `realValueToDisplayValue` 真实值转换成显示值回调方法。

  - `displayValueToRealValue` 显示值转换成真实值回调方法。

  - `realValueToValue` 真实值转换成值回调方法。

  - `displayValueToText` 显示值转换成显示文字回调方法。

  - `minSpan` 最小跨度计算回调方法。

  - `createRange` 创建轴上取值范围回调方法。

  - `createTicks` 创建分割信息回调方法。

### 返回值 

`registerYAxis` 返回 `undefined` 。

## 用法 

### 基本使用 

```ts
import { init, registerYAxis } from 'klinecharts';

registerYAxis({
  name: 'customYAxisBasic',
  minSpan: () => Math.pow(10, -2),
  displayValueToText: value => `${value.toFixed(2)}%`,
  valueToRealValue: (value, { range }) => (value - range.from) / range.range * range.realRange + range.realFrom,
  realValueToValue: (value, { range }) => (value - range.realFrom) / range.realRange * range.range + range.from,
  createRange: ({ chart, defaultRange }) => {
    const kLineDataList = chart.getDataList()
    const visibleRange = chart.getVisibleRange()
    const kLineData = kLineDataList[visibleRange.from]
    if (kLineData) {
      const realFrom = -200
      const realTo = 200
      const from = realFrom / 100 * kLineData.close + kLineData.close
      const to = realTo / 100 * kLineData.close + kLineData.close
      const realRange = realTo - realFrom
      return {
        from,
        to,
        range: to - from,
        realFrom,
        realTo,
        realRange,
        displayFrom: realFrom,
        displayTo: realTo,
        displayRange: realRange
      }
    }
    return defaultRange
  }
});

const chart = init(
  'custom-y-axis-basic-chart',
  {
    layout: [
      {
        type: 'candle',
        options: {
          axis: {
            name: 'customYAxisBasic',
          }
        }
      }
    ]
  }
);

fetch('https://klinecharts.com/datas/kline.json')
  .then(res => res.json())
  .then(dataList => { chart.applyNewData(dataList); });

```

# 15、utils 工具类方法集合

## 方法列表 

### utils.clone(target) 

```
(target: unknown) => unknown
```

深度复制。

### utils.merge(target, source) 

```
(target: object, source: object) => void
```

将一个对象合并到另一个对象。

### utils.isString(value) 

```
(value: unknown) => boolean
```

检查某个值是否是字符串。

### utils.isNumber(value) 

```
(value: unknown) => boolean
```

检查某个值是否是数字。

### utils.isValid(value) 

```
(value: unknown) => boolean
```

检查某个值是否有效。

### utils.isObject(value) 

```
(value: unknown) => boolean
```

检查某个值是否是对象。

### utils.isFunction(value) 

```
(value: unknown) => boolean
```

检查某个值是否是方法。

### utils.isBoolean(value) 

```
(value: unknown) => boolean
```

检查某个值是否是bool值。

### utils.formatValue(value, key, defaultValue) 

```
(data: unknown, key: string, defaultValue?: unknown) => unknown
```

从某个值取对应的值，支持嵌套，如`const o = { a: { b: { c: 1 } } }`，`formatValue(o, 'a.b.c')`取`c`的值。

### utils.formatPrecision(value) 

```
(value: string | number, precision?: number) => string
```

格式化精度。

### utils.formatBigNumber(value) 

```
(value: string | number) => string
```

格式化大的数字，如1000转换成1k，1000000转换为1M等。

### utils.formatDate(dateTimeFormat, timestamp, format) 

```
(dateTimeFormat: Intl.DateTimeFormat, timestamp: number, format: string) => string
```

格式化日期。`format`格式，如'YYYY-MM-DD HH:mm:ss'。

### utils.formatThousands(value, sign) 

```
(value: string | number, sign: string) => string
```

格式化千分符。

### utils.formatFoldDecimal(value, threshold) 

```
(value: string | number, threshold: number) => string
```

格式化折叠小数。

### utils.calcTextWidth(text, size, weight, family) 

```
(text: string, size?: number, weight?: string | number, family?: string) => number
```

计算文字宽度

### utils.getLinearSlopeIntercept(coordinate1, coordinate2) 

```
(
  coordinate1: {
    x: number
    y: number
  },
  coordinate2: {
    x: number
    y: number
  }
) => []
```

根据两个坐标点，获取点组成的线的斜率和常数项，即`y = kx + b`中的`k`和`b`。

### utils.getLinearYFromCoordinates(coordinate1, coordinate2, targetCoordinate) 

```
(
  coordinate1: {
    x: number
    y: number
  },
  coordinate2: {
    x: number
    y: number
  }
  targetCoordinate: {
    x: number
    y: number
  }
) => number
```

获取一个点在另外两个坐标点形成的线上的y轴坐标值。

### utils.getLinearYFromSlopeIntercept(kb, targetCoordinate) 

```
(
  kb: Array<number>,
  targetCoordinate: {
    x: number
    y: number
  }
) => number
```

获取一个点在斜率和常数项形成的线上的y轴坐标值。

### utils.checkCoordinateOnArc(coordinate, arc) 

```
(
  coordinate: {
    x: number
    y: number
  },
  arc: {
    x: number
    y: number
    r: number
    startAngle: number
    endAngle: number
  }
) => boolean
```

检查某个坐标点是否在圆弧上。

- `coordinate` 坐标点信息

- ```
  arc
  ```

   圆弧参数 

  - `x` 圆心的x轴值
  - `y` 圆心的y轴值
  - `r` 半径
  - `startAngle` 起始角度
  - `endAngle` 结束角度

### utils.checkCoordinateOnCircle(coordinate, circle) 

```
(
  coordinate: {
    x: number
    y: number
  },
  circle: {
    x: number
    y: number
    r: number
  }
) => boolean
```

检查某个坐标点是否在圆上。

- `coordinate` 坐标点信息

- ```
  circle
  ```

   圆参数 

  - `x` 圆心的x轴值
  - `y` 圆心的y轴值
  - `r` 半径

### utils.checkCoordinateOnLine(coordinate, line) 

```
(
  coordinate: {
    x: number
    y: number
  },
  line: {
    coordinates: Array<{
      x: number
      y: number
    }>
  }
) => boolean
```

检查某个坐标点是否在线上。

### utils.checkCoordinateOnPolygon(coordinate, polygon) 

```
(
  coordinate: {
    x: number
    y: number
  },
  polygon: {
    coordinates: Array<{
      x: number
      y: number
    }>
  }
) => boolean
```

检查某个坐标点是否在多边形上。

### utils.checkCoordinateOnRect(coordinate, rect) 

```
(
  coordinate: {
    x: number
    y: number
  },
  rect: {
    x: number
    y: number
    width: number
    height: number
  }
) => boolean
```

检查某个坐标点是否在矩形上。

- `coordinate` 坐标点信息

- ```
  rect
  ```

   矩形参数 

  - `x` 起始点x轴值
  - `y` 起始点y轴值
  - `width` 宽度
  - `height` 高度

### utils.checkCoordinateOnText(coordinate, text, styles) 

```
(
  coordinate: {
    x: number
    y: number
  },
  text: {
    x: number
    y: number
    text: unknown
    align?: 'center' | 'end' | 'left' | 'right' | 'start'
    baseline?: 'alphabetic' | 'bottom' | 'hanging' | 'ideographic' | 'middle' | 'top'
  },
  styles: {
    color?: string
    size?: number
    family?: string
    weight?: number | string
  }
) => boolean
```

检查某个坐标点是否在文字上。

- `coordinate` 坐标点信息

- ```
  text
  ```

   文字参数 

  - `x` 起始点x轴值
  - `y` 起始点y轴值
  - `text` 文字内容
  - `align` 水平对齐方式
  - `baseline` 垂直对齐方式

- ```
  styles
  ```

   样式 

  - `color` 颜色
  - `size` 尺寸
  - `family` 字体
  - `weight` 权重