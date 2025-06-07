/**
 * namespace Exchange
 *
 * backend api module: "Exchange"
 */
declare namespace Api {
  namespace Exchange {
    /** exchange position */
    type Position = Common.CommonRecord<{
      /** 主键ID */
      rowId: CommonType.IdType;
      /** 交易所代码 */
      exchangeCode: string;
      /** 用户ID */
      userId: CommonType.IdType;
      /** 产品类型 MARGIN(币币杠杆)/SWAP(永续合约)/FUTURES(交割合约)/OPTION(期权) */
      instType: string;
      /** 保证金模式 cross(全仓)/isolated(逐仓) */
      marginMode: string;
      /** 持仓ID */
      positionId: string;
      /** 持仓方向 long(开多)/short(开空)/net(买卖模式) */
      positionSide: string;
      /** 持仓数量，逐仓自主划转模式下，转入保证金后会产生pos为0的仓位 */
      positionAmount: number;
      /** 仓位资产币种，仅适用于币币杠杆仓位 */
      positionCurrency: string;
      /** 可平仓数量，适用于币币杠杆、期权 */
      availablePosition: number;
      /** 开仓均价，会随结算周期变化 */
      averagePrice: number;
      /** 未结算均价，不受结算影响的加权开仓价格 */
      unsettledAveragePrice: number;
      /** 未实现收益（以标记价格计算） */
      unrealizedProfitLoss: number;
      /** 未实现收益率（以标记价格计算） */
      unrealizedProfitLossRate: number;
      /** 以最新成交价格计算的未实现收益，主要做展示使用 */
      uplBasedOnLastPrice: number;
      /** 以最新成交价格计算的未实现收益率 */
      uplRateBasedOnLastPrice: number;
      /** 产品ID，如 BTC-USDT-SWAP */
      instrumentId: string;
      /** 杠杆倍数，不适用于期权以及组合保证金模式下的全仓仓位 */
      leverage: number;
      /** 预估强平价，不适用于期权 */
      liquidationPrice: number;
      /** 最新标记价格 */
      markPrice: number;
      /** 最新成交价 */
      lastTradePrice: number;
      /** 最新指数价格 */
      indexPrice: number;
      /** 保证金币种的市场最新美金价格，仅适用于期权 */
      usdMarketPrice: number;
      /** 盈亏平衡价 */
      breakEvenPrice: number;
      /** 初始保证金，仅适用于全仓 */
      initialMarginRequirement: number;
      /** 保证金余额，可增减，仅适用于逐仓 */
      marginBalance: number;
      /** 保证金率 */
      marginRatio: number;
      /** 维持保证金 */
      maintenanceMargin: number;
      /** 占用保证金的币种 */
      marginCurrency: string;
      /** 负债额，仅适用于币币杠杆 */
      liabilityAmount: number;
      /** 负债币种，仅适用于币币杠杆 */
      liabilityCurrency: string;
      /** 利息，已经生成的未扣利息 */
      interestAccrued: number;
      /** 最新成交ID */
      tradeId: string;
      /** 期权市值，仅适用于期权 */
      optionMarketValue: number;
      /** 逐仓杠杆负债对应平仓挂单的数量 */
      pendingCloseOrderLiability: number;
      /** 以美金价值为单位的持仓数量 */
      positionNotionalUsd: number;
      /** ADL信号区，分为5档，从1到5，数字越小代表adl强度越弱 */
      adlSignalZone: string;
      /** 美金本位持仓仓位delta，仅适用于期权 */
      deltaBs: string;
      /** 美金本位持仓仓位gamma，仅适用于期权 */
      gammaBs: string;
      /** 美金本位持仓仓位theta，仅适用于期权 */
      thetaBs: string;
      /** 美金本位持仓仓位vega，仅适用于期权 */
      vegaBs: string;
      /** 币本位持仓仓位delta，仅适用于期权 */
      deltaPa: string;
      /** 币本位持仓仓位gamma，仅适用于期权 */
      gammaPa: string;
      /** 币本位持仓仓位theta，仅适用于期权 */
      thetaPa: string;
      /** 币本位持仓仓位vega，仅适用于期权 */
      vegaPa: string;
      /** 现货对冲占用数量，适用于组合保证金模式 */
      spotInUseAmount: number;
      /** 现货对冲占用币种，如 BTC，适用于组合保证金模式 */
      spotInUseCurrency: string;
      /** 用户自定义现货占用数量，适用于组合保证金模式 */
      customSpotInUseAmount: number;
      /** 系统计算得到的最大可能现货占用数量，适用于组合保证金模式 */
      maxSpotInUseAmount: number;
      /** 已实现收益，仅适用于交割/永续/期权 */
      realizedProfitLoss: number;
      /** 已结算收益，仅适用于全仓交割 */
      settledProfitLoss: number;
      /** 平仓订单累计收益额 */
      cumulativePnl: number;
      /** 累计手续费金额，正数代表平台返佣，负数代表平台扣除 */
      cumulativeFee: number;
      /** 累计资金费用 */
      cumulativeFundingFee: number;
      /** 累计爆仓罚金，有值时为负数 */
      liquidationPenalty: number;
      /** 外部业务id，如体验券id */
      businessReferenceId: string;
      /** 外部业务类型 */
      businessReferenceType: string;
      /** 持仓创建时间 */
      positionCreateTime: string;
      /** 最近一次持仓更新时间 */
      positionUpdateTime: string;
    }>;

    /** exchange position search params */
    type PositionSearchParams = CommonType.RecordNullable<
      Pick<
        Api.Exchange.Position,
        | 'exchangeCode'
        | 'userId'
        | 'instType'
        | 'marginMode'
        | 'positionId'
        | 'positionSide'
        | 'positionAmount'
        | 'positionCurrency'
        | 'availablePosition'
        | 'averagePrice'
        | 'unsettledAveragePrice'
        | 'unrealizedProfitLoss'
        | 'unrealizedProfitLossRate'
        | 'uplBasedOnLastPrice'
        | 'uplRateBasedOnLastPrice'
        | 'instrumentId'
        | 'leverage'
        | 'liquidationPrice'
        | 'markPrice'
        | 'lastTradePrice'
        | 'indexPrice'
        | 'usdMarketPrice'
        | 'breakEvenPrice'
        | 'initialMarginRequirement'
        | 'marginBalance'
        | 'marginRatio'
        | 'maintenanceMargin'
        | 'marginCurrency'
        | 'liabilityAmount'
        | 'liabilityCurrency'
        | 'interestAccrued'
        | 'tradeId'
        | 'optionMarketValue'
        | 'pendingCloseOrderLiability'
        | 'positionNotionalUsd'
        | 'adlSignalZone'
        | 'deltaBs'
        | 'gammaBs'
        | 'thetaBs'
        | 'vegaBs'
        | 'deltaPa'
        | 'gammaPa'
        | 'thetaPa'
        | 'vegaPa'
        | 'spotInUseAmount'
        | 'spotInUseCurrency'
        | 'customSpotInUseAmount'
        | 'maxSpotInUseAmount'
        | 'realizedProfitLoss'
        | 'settledProfitLoss'
        | 'cumulativePnl'
        | 'cumulativeFee'
        | 'cumulativeFundingFee'
        | 'liquidationPenalty'
        | 'businessReferenceId'
        | 'businessReferenceType'
        | 'positionCreateTime'
        | 'positionUpdateTime'
      > &
      Api.Common.CommonSearchParams
    >;

    /** exchange position operate params */
    type PositionOperateParams = CommonType.RecordNullable<
      Pick<
        Api.Exchange.Position,
        | 'rowId'
        | 'exchangeCode'
        | 'userId'
        | 'instType'
        | 'marginMode'
        | 'positionId'
        | 'positionSide'
        | 'positionAmount'
        | 'positionCurrency'
        | 'availablePosition'
        | 'averagePrice'
        | 'unsettledAveragePrice'
        | 'unrealizedProfitLoss'
        | 'unrealizedProfitLossRate'
        | 'uplBasedOnLastPrice'
        | 'uplRateBasedOnLastPrice'
        | 'instrumentId'
        | 'leverage'
        | 'liquidationPrice'
        | 'markPrice'
        | 'lastTradePrice'
        | 'indexPrice'
        | 'usdMarketPrice'
        | 'breakEvenPrice'
        | 'initialMarginRequirement'
        | 'marginBalance'
        | 'marginRatio'
        | 'maintenanceMargin'
        | 'marginCurrency'
        | 'liabilityAmount'
        | 'liabilityCurrency'
        | 'interestAccrued'
        | 'tradeId'
        | 'optionMarketValue'
        | 'pendingCloseOrderLiability'
        | 'positionNotionalUsd'
        | 'adlSignalZone'
        | 'deltaBs'
        | 'gammaBs'
        | 'thetaBs'
        | 'vegaBs'
        | 'deltaPa'
        | 'gammaPa'
        | 'thetaPa'
        | 'vegaPa'
        | 'spotInUseAmount'
        | 'spotInUseCurrency'
        | 'customSpotInUseAmount'
        | 'maxSpotInUseAmount'
        | 'realizedProfitLoss'
        | 'settledProfitLoss'
        | 'cumulativePnl'
        | 'cumulativeFee'
        | 'cumulativeFundingFee'
        | 'liquidationPenalty'
        | 'businessReferenceId'
        | 'businessReferenceType'
        | 'positionCreateTime'
        | 'positionUpdateTime'
      >
    >;

    /** exchange position list */
    type PositionList = Api.Common.PaginatingQueryRecord<Position>;
  }
}
