/**
 * 交易所命名空间
 *
 * 后端API模块: "Exchange"
 */
declare namespace Api {
  namespace Exchange {
    /** 交易所持仓 */
    type Position = Common.CommonRecord<{
      /** 主键ID */
      rowId: CommonType.IdType;
      /** 交易所代码 如：okx, binance, huobi 等 */
      exchangeCode: string;
      /** 用户ID */
      userId: CommonType.IdType;
      /** 产品类型 MARGIN：币币杠杆 SWAP：永续合约 FUTURES：交割合约 OPTION：期权 */
      instType: string;
      /** 保证金模式 cross：全仓 isolated：逐仓 */
      marginMode: string;
      /** 持仓ID 存在有效期的属性，自最近一次完全平仓算起，满30天 posId 会失效 */
      posId: string;
      /** 持仓方向 long：开平仓模式开多 short：开平仓模式开空 net：买卖模式 */
      posSide: string;
      /** 持仓数量，逐仓自主划转模式下，转入保证金后会产生pos为0的仓位 */
      posNum: string;
      /** 仓位资产币种，仅适用于币币杠杆仓位 */
      posCcy: string;
      /** 可平仓数量，适用于币币杠杆、期权 */
      availPosNum: string;
      /** 开仓均价 会随结算周期变化，特别是在交割合约全仓模式下 */
      avgPx: string;
      /** 未结算均价 不受结算影响的加权开仓价格，仅在新增头寸时更新 仅适用于全仓交割 */
      nonSettleAvgPx: string;
      /** 未实现收益（以标记价格计算） */
      upl: string;
      /** 未实现收益率（以标记价格计算） */
      uplRatio: string;
      /** 以最新成交价格计算的未实现收益，主要做展示使用，实际值还是upl */
      uplLastPx: string;
      /** 以最新成交价格计算的未实现收益率 */
      uplRatioLastPx: string;
      /** 产品ID，如 BTC-USDT-SWAP */
      instId: string;
      /** 杠杆倍数，不适用于期权以及组合保证金模式下的全仓仓位 */
      lever: string;
      /** 预估强平价 不适用于期权 */
      closePx: string;
      /** 最新标记价格 */
      marketPx: string;
      /** 初始保证金，仅适用于全仓 */
      initMargin: string;
      /** 保证金余额，可增减，仅适用于逐仓 */
      margin: string;
      /** 维持保证金率 */
      marginRatio: string;
      /** 维持保证金 */
      maintMargin: string;
      /** 负债额，仅适用于币币杠杆 */
      liabAmount: string;
      /** 负债币种，仅适用于币币杠杆 */
      liabCcy: string;
      /** 利息，已经生成的未扣利息 */
      interest: string;
      /** 最新成交ID */
      tradeId: string;
      /** 期权市值，仅适用于期权 */
      optVal: string;
      /** 逐仓杠杆负债对应平仓挂单的数量 */
      pendingCloseOrdLiabVal: string;
      /** 以美金价值为单位的持仓数量 */
      notionalUsd: string;
      /** 信号区 分为5档，从1到5，数字越小代表adl强度越弱 仅适用于交割/永续/期权 */
      singleZone: string;
      /** 占用保证金的币种 */
      marginCcy: string;
      /** 最新成交价 */
      lastPx: string;
      /** 最新指数价格 */
      indexPx: string;
      /** 保证金币种的市场最新美金价格 仅适用于期权 */
      usdPx: string;
      /** 盈亏平衡价 */
      breakevenPx: string;
      /** 美金本位持仓仓位delta，仅适用于期权 */
      deltaBS: string;
      /** 币本位持仓仓位delta，仅适用于期权 */
      deltaPA: string;
      /** 美金本位持仓仓位gamma，仅适用于期权 */
      gammaBS: string;
      /** 币本位持仓仓位gamma，仅适用于期权 */
      gammaPA: string;
      /** 美金本位持仓仓位theta，仅适用于期权 */
      thetaBS: string;
      /** 币本位持仓仓位theta，仅适用于期权 */
      thetaPA: string;
      /** 美金本位持仓仓位vega，仅适用于期权 */
      vegaBS: string;
      /** 币本位持仓仓位vega，仅适用于期权 */
      vegaPA: string;
      /** 现货对冲占用数量 适用于组合保证金模式 */
      spotInUseAmount: string;
      /** 现货对冲占用币种，如 BTC 适用于组合保证金模式 */
      spotInUseCurrency: string;
      /** 用户自定义现货占用数量 适用于组合保证金模式 */
      customSpotInUseAmount: string;
      /** 系统计算得到的最大可能现货占用数量 适用于组合保证金模式 */
      maxSpotInUseAmt: string;
      /** 已实现收益 仅适用于交割/永续/期权 realizedPnl = pnl + fee + fundingFee + liqPenalty + settledPnl */
      realizedPnl: string;
      /** 已结算收益 仅适用于全仓交割 */
      settledPnl: string;
      /** 平仓订单累计收益额 */
      pnl: string;
      /** 累计手续费金额，正数代表平台返佣，负数代表平台扣除 */
      fee: string;
      /** 累计资金费用 */
      fundingFee: string;
      /** 累计爆仓罚金，有值时为负数 */
      liqPenalty: string;
      /** 平仓订单累计收益额（总计） */
      totalPnl: string;
      /** 平仓订单累计收益率 */
      totalPnlRatio: string;
      /** 平仓策略委托订单列表 */
      closeOrderAlgoList: CloseOrderAlgo[];
      /** 持仓创建时间 Unix时间戳的毫秒数格式 */
      posCreateTime: string;
      /** 持仓更新时间 Unix时间戳的毫秒数格式 */
      posUpdateTime: string;
      /** 外部业务id，如体验券id */
      refId: string;
      /** 外部业务类型 */
      refType: string;
    }>;

    /** 平仓策略委托订单 */
    type CloseOrderAlgo = {
      /** 策略委托单ID */
      algoId: string;
      /** 止损触发价 */
      slTriggerPx: string;
      /** 止损触发价类型 last：最新价格 index：指数价格 mark：标记价格 */
      slTriggerPxType: string;
      /** 止盈委托价 */
      tpTriggerPx: string;
      /** 止盈触发价类型 last：最新价格 index：指数价格 mark：标记价格 */
      tpTriggerPxType: string;
      /** 策略委托触发时，平仓的百分比。1 代表100% */
      closeFraction: string;
    };

    /** 交易所持仓搜索参数 */
    type PositionSearchParams = CommonType.RecordNullable<
      Pick<
        Api.Exchange.Position,
        // 核心业务字段
        | 'exchangeCode' // 交易所筛选
        | 'userId' // 用户筛选
        | 'instType' // 产品类型筛选
        | 'instId' // 交易对筛选

        // 持仓标识字段
        | 'posId' // 持仓ID
        | 'posSide' // 持仓方向
        | 'marginMode' // 保证金模式

        // 时间范围字段
        | 'posCreateTime' // 创建时间范围
        | 'posUpdateTime' // 更新时间范围
      > &
        Api.Common.CommonSearchParams
    >;

    /** 交易所持仓操作参数 */
    type PositionOperateParams = CommonType.RecordNullable<
      Omit<Api.Exchange.Position, 'posCreateTime' | 'posUpdateTime'>
    >;

    /** 交易所持仓列表 */
    type PositionList = Api.Common.PaginatingQueryRecord<Position>;
  }
}
