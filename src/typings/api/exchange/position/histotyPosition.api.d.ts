/**
 * namespace Exchange
 *
 * backend api module: "Exchange"
 */
declare namespace Api {
  namespace Exchange {
    /** exchange history position */
    type HistoryPosition = Common.CommonRecord<{
      /** 主键ID */
      rowId: CommonType.IdType;
      /** 交易所代码 如：okx, binance, huobi 等 */
      exchangeCode: string;
      /** 用户ID */
      userId: CommonType.IdType;
      /** 产品类型 MARGIN：币币杠杆 SWAP：永续合约 FUTURES：交割合约 OPTION：期权 */
      instType: string;
      /** 交易产品ID 如：BTC-USD-SWAP */
      instId: string;
      /** 保证金模式 cross：全仓 isolated：逐仓 */
      marginMode: string;
      /** 最近一次平仓的类型 1：部分平仓 2：完全平仓 3：强平 4：强减 5：ADL自动减仓 */
      lastCloseType: string;
      /** 仓位创建时间 Unix时间戳的毫秒数格式 */
      posCreateTime: string;
      /** 仓位更新时间 Unix时间戳的毫秒数格式 */
      posUpdateTime: string;
      /** 开仓均价 会随结算周期变化，特别是在交割合约全仓模式下 */
      openAvgPx: number;
      /** 未结算均价 不受结算影响的加权开仓价格，仅在新增头寸时更新 */
      nonSettleAvgPx: number;
      /** 平仓均价 */
      closeAvgPx: number;
      /** 仓位ID 存在有效期的属性，自最近一次完全平仓算起，满30天 posId 会失效 */
      positionId: string;
      /** 最大持仓量 */
      openMaxPos: number;
      /** 累计平仓量 */
      closeTotalPos: number;
      /** 已实现收益 仅适用于交割/永续/期权 realizedPnl = pnl + fee + fundingFee + liqPenalty + settledPnl */
      realizedPnl: number;
      /** 已实现收益（结算部分） 仅适用于全仓交割 */
      settledPnl: number;
      /** 已实现收益率 */
      pnlRatio: number;
      /** 累计手续费金额 正数代表平台返佣，负数代表平台扣除 */
      fee: number;
      /** 累计资金费用 */
      fundingFee: number;
      /** 累计爆仓罚金 有值时为负数 */
      liqPenalty: number;
      /** 已实现收益 */
      pnl: number;
      /** 持仓模式方向 long：开平仓模式开多 short：开平仓模式开空 net：买卖模式 */
      positionSide: string;
      /** 杠杆倍数 */
      lever: number;
      /** 持仓方向 long：多 short：空 仅适用于杠杆/交割/永续/期权 */
      direction: string;
      /** 触发标记价格 type 为3,4,5时有值；为1,2时为空 */
      triggerPx: number;
      /** 标的指数 */
      uly: string;
      /** 占用保证金的币种 */
      ccy: string;
    }>;

    /** exchange history position search params */
    type HistoryPositionSearchParams = CommonType.RecordNullable<
      Pick<
        Api.Exchange.HistoryPosition,
        | 'exchangeCode'
        | 'userId'
        | 'instType'
        | 'instId'
        | 'marginMode'
        | 'lastCloseType'
        | 'posCreateTime'
        | 'posUpdateTime'
        | 'openAvgPx'
        | 'nonSettleAvgPx'
        | 'closeAvgPx'
        | 'positionId'
        | 'openMaxPos'
        | 'closeTotalPos'
        | 'realizedPnl'
        | 'settledPnl'
        | 'pnlRatio'
        | 'fee'
        | 'fundingFee'
        | 'liqPenalty'
        | 'pnl'
        | 'positionSide'
        | 'lever'
        | 'direction'
        | 'triggerPx'
        | 'uly'
        | 'ccy'
      > &
        Api.Common.CommonSearchParams
    >;

    /** exchange history position operate params */
    type HistoryPositionOperateParams = CommonType.RecordNullable<
      Pick<
        Api.Exchange.HistoryPosition,
        | 'rowId'
        | 'exchangeCode'
        | 'userId'
        | 'instType'
        | 'instId'
        | 'marginMode'
        | 'lastCloseType'
        | 'posCreateTime'
        | 'posUpdateTime'
        | 'openAvgPx'
        | 'nonSettleAvgPx'
        | 'closeAvgPx'
        | 'positionId'
        | 'openMaxPos'
        | 'closeTotalPos'
        | 'realizedPnl'
        | 'settledPnl'
        | 'pnlRatio'
        | 'fee'
        | 'fundingFee'
        | 'liqPenalty'
        | 'pnl'
        | 'positionSide'
        | 'lever'
        | 'direction'
        | 'triggerPx'
        | 'uly'
        | 'ccy'
      >
    >;

    /** exchange history position list */
    type HistoryPositionList = Api.Common.PaginatingQueryRecord<HistoryPosition>;
  }
}
