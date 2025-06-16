# K线数据重构功能文档

## 1. 功能说明

K线数据功能已重构为基于交易所分层的架构，支持多交易所的K线数据获取，目前支持欧易(OKX)和币安(BINANCE)。

### 主要功能特性
- 多交易所支持（OKX、BINANCE）
- 实时K线数据获取
- 历史K线数据获取（支持大量数据分批获取）
- 统一的数据格式和API接口
- 交易对有效性验证
- 支持多种时间周期

## 2. 接口说明

### 基础路径
```
/exchange/kline
```

### 主要接口

#### 2.1 获取K线数据
```http
GET /exchange/kline/data
```

**请求参数：**
| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| exchange | String | 否 | OKX | 交易所代码 |
| symbol | String | 是 | - | 交易对 |
| timeframe | String | 是 | - | 时间周期 |
| limit | Integer | 否 | 100 | 数据条数（最大300） |
| before | String | 否 | - | 分页查询之前的时间戳 |

#### 2.2 获取历史K线数据
```http
GET /exchange/kline/history
```

**请求参数：**
| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| exchange | String | 否 | OKX | 交易所代码 |
| symbol | String | 是 | - | 交易对 |
| timeframe | String | 是 | - | 时间周期 |
| limit | Integer | 否 | 300 | 数据条数（最大1000） |
| beforeTimestamp | Long | 否 | - | 分页查询之前的时间戳 |

#### 2.3 获取最新K线数据
```http
GET /exchange/kline/latest
```

#### 2.4 验证交易对
```http
GET /exchange/kline/validate
```

#### 2.5 获取支持的时间周期
```http
GET /exchange/kline/timeframes
```

#### 2.6 获取支持的交易所
```http
GET /exchange/kline/exchanges
```

## 3. 请求/响应参数

### 3.1 OKX 接口映射

| 系统字段 | OKX API字段 | 类型 | 说明 |
|----------|-------------|------|------|
| instId | symbol | String | 交易对ID，如BTC-USDT |
| timeframe | bar | String | 时间周期 |
| limit | limit | String | 数据条数 |
| before | before | String | 查询此时间戳之前的数据 |

### 3.2 BINANCE 接口映射

| 系统字段 | BINANCE API字段 | 类型 | 说明 |
|----------|-----------------|------|------|
| symbol | symbol | String | 交易对，如BTCUSDT |
| timeframe | interval | String | 时间周期 |
| limit | limit | Integer | 数据条数 |
| before | endTime | Long | 结束时间戳 |

### 3.3 响应数据格式

```json
{
  "code": 200,
  "msg": "操作成功",
  "data": [
    {
      "timestamp": 1640995200000,
      "openTime": "2022-01-01T00:00:00",
      "openPrice": 46000.50,
      "highPrice": 46500.00,
      "lowPrice": 45800.00,
      "closePrice": 46200.00,
      "volume": 1200.5,
      "quoteVolume": 55400000.0
    }
  ]
}
```

## 4. 功能逻辑说明

### 4.1 交易所抽象层
- **ExchangeApiServiceFactory**: 交易所服务工厂，根据交易所代码返回对应的服务实例
- **IExchangeApiService**: 统一的交易所服务接口，包含K线数据获取方法
- **OkxApiServiceImpl**: 欧易交易所实现
- **BinanceApiServiceImpl**: 币安交易所实现

### 4.2 数据流程

1. **请求处理**
   - 前端传入交易所代码（默认OKX）
   - KlineController根据交易所代码获取对应服务
   - 构建标准化请求参数

2. **交易所API调用**
   - 各交易所实现类转换参数格式
   - 调用相应交易所的原生API
   - 处理API响应和错误

3. **数据标准化**
   - 将不同交易所的数据格式转换为统一格式
   - 进行数据验证和过滤
   - 返回标准化的K线数据

### 4.3 时间周期转换

**通用格式 → OKX格式**
- 1m → 1m
- 1h → 1H  
- 1d → 1D
- 1w → 1W
- 1M → 1M

**通用格式 → BINANCE格式**
- 1m → 1m
- 1h → 1h
- 1d → 1d
- 1w → 1w
- 1M → 1M

## 5. 数据库设计

### 5.1 数据结构设计

**JSONObject 数据格式：**

| 字段名 | 类型 | 说明 | 对应OKX | 对应BINANCE |
|--------|------|------|---------|-------------|
| timestamp | Long | 时间戳(毫秒) | ts | 开盘时间 |
| openTime | String | 开盘时间(ISO格式) | 转换timestamp | 转换timestamp |
| openPrice | BigDecimal | 开盘价 | o | 开盘价 |
| highPrice | BigDecimal | 最高价 | h | 最高价 |
| lowPrice | BigDecimal | 最低价 | l | 最低价 |
| closePrice | BigDecimal | 收盘价 | c | 收盘价 |
| volume | BigDecimal | 成交量 | vol | 成交量 |
| quoteVolume | BigDecimal | 成交额 | volCcyQuote | 成交额 |

**注意：** 
- 统一使用JSONObject格式，不使用VO/BO类
- 金额字段使用`amt`表示，数量字段使用`num`表示（如需要可调整）
- 时间字段统一使用UTC+8时区（Asia/Shanghai）

## 6. 架构优势

### 6.1 扩展性
- 新增交易所只需实现`IExchangeApiService`接口
- 无需修改控制器和前端代码
- 支持不同交易所的特殊功能

### 6.2 统一性
- 统一的API接口和数据格式
- 统一的错误处理和日志记录
- 统一的参数验证和转换

### 6.3 可维护性
- 分层清晰，职责明确
- 便于单元测试和集成测试
- 代码复用率高

## 7. 使用示例

### 7.1 前端调用
```javascript
// 获取OKX的BTC-USDT 1分钟K线数据
const result = await getKlineData({
    exchange: 'OKX',
    symbol: 'BTC-USDT',
    timeframe: '1m',
    limit: 100
});

// 获取BINANCE的BTCUSDT 1小时K线数据
const result = await getKlineData({
    exchange: 'BINANCE', 
    symbol: 'BTC-USDT', // 前端统一格式，后端自动转换
    timeframe: '1h',
    limit: 100
});
```

### 7.2 Vue组件使用
```vue
<KLineChart 
    :instrumentId="'BTC-USDT'"
    :exchangeCode="'OKX'"
    :defaultPeriod="'1m'"
    :height="'600px'"
/>
```

## 8. 配置说明

### 8.1 交易所配置
```java
// 在ExchangeApiServiceFactory中配置支持的交易所
public static final String EXCHANGE_OKX = "okx";
public static final String EXCHANGE_BINANCE = "BINANCE";
```

### 8.2 API配置
各交易所的API密钥配置在对应的实现类中，建议后续移至配置文件。

## 9. 其他建议

1. **缓存机制**: 可以在服务层添加Redis缓存，减少API调用频率
2. **限流保护**: 针对不同交易所设置不同的请求频率限制
3. **监控告警**: 添加API调用成功率和响应时间监控
4. **配置外化**: 将API密钥等敏感信息移至配置文件
5. **数据持久化**: 可以考虑将K线数据存储到数据库，支持离线查询
6. **错误重试**: 增加API调用失败的重试机制
7. **数据验证**: 加强对K线数据的合理性验证

## 10. 版本历史

- **v1.0**: 初始版本，支持OKX单一交易所
- **v2.0**: 重构为多交易所架构，支持OKX和BINANCE
- **v2.1**: 优化架构，统一使用JSONObject，简化API接口

### v2.1 主要变化：
- 移除VO/BO类，统一使用JSONObject
- 简化前端API调用，移除复杂的缓存逻辑
- 优化控制器路径为 `/exchange/kline`
- 直接调用交易所API，实时获取数据
- 支持多交易所数据格式标准化 