declare namespace API {
  namespace KLineChart {
    /** K线数据项 */
    type KLineDataItem =
      | [
          number, // 时间戳
          number, // 开盘价
          number, // 最高价
          number, // 最低价
          number, // 收盘价
          number, // 成交量
          number // 成交额(可选)
        ]
      | {
          timestamp: number;
          open: number;
          high: number;
          low: number;
          close: number;
          volume: number;
          turnover?: number;
        };

    /** K线请求参数 */
    interface KLineParams {
      /** 交易对 */
      symbol: string;
      /** 时间周期 */
      timeframe: string;
      /** 数据条数限制 */
      limit?: number;
      /** 分页参数 - 请求此时间戳之前的数据 */
      after?: string;
      /** 分页参数 - 请求此时间戳之后的数据 */
      before?: string;
    }

    /** K线API响应数据 */
    interface KLineResponse {
      /** 状态码 */
      code?: string | number;
      /** 成功标识 */
      success?: boolean;
      /** 响应消息 */
      msg?: string;
      message?: string;
      /** K线数据数组 */
      data: KLineDataItem[];
      /** 备用数据字段 */
      result?: KLineDataItem[];
    }

    /** 历史K线请求参数 */
    interface HistoryKLineParams extends KLineParams {
      /** 开始时间 */
      start?: string;
      /** 结束时间 */
      end?: string;
    }

    /** 指数K线请求参数 */
    interface IndexKLineParams extends KLineParams {
      /** 指数类型 */
      indexType?: string;
    }

    /** 标记价格K线请求参数 */
    interface MarkPriceKLineParams extends KLineParams {
      /** 合约类型 */
      instType?: string;
    }

    /** K线API帮助信息 */
    interface KLineHelpResponse {
      /** 支持的时间周期 */
      timeframes: string[];
      /** 支持的交易对 */
      symbols: string[];
      /** API限制信息 */
      limits: {
        maxLimit: number;
        defaultLimit: number;
      };
    }

    /** 时间粒度配置 */
    interface TimeGranularityMapping {
      [key: string]: {
        [timeframe: string]: string;
      };
    }

    /** 时间周期配置 */
    interface TimePeriod {
      type: 'minute' | 'hour' | 'day' | 'week' | 'month';
      span: number;
    }
  }
}
