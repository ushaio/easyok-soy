/**
 * Namespace Api
 *
 * All backend api type
 */
declare namespace Api {
    /**
     * namespace instrument
     *
     * backend api module: "instrument"
     */
    namespace Exchange {
        /** exchange instrument */
        type Instrument = Common.CommonRecord<{
            /** 主键 */
            rowId: CommonType.IdType;
            /** 交易所编码 */
            exchangeCode: string;
            /** 产品类型 */
            instrumentType: string;
            /** 产品ID，如 BTC-USDT */
            instrumentId: CommonType.IdType;
            /** 标的指数，如 BTC-USD，仅适用于杠杆/交割/永续/期权 */
            underlying: string;
            /** 交易品种，如 BTC-USD，仅适用于杠杆/交割/永续/期权 */
            instrumentFamily: string;
            /** 交易货币币种，如 BTC-USDT 中的 BTC，仅适用于币币/币币杠杆 */
            baseCurrency: string;
            /** 计价货币币种，如 BTC-USDT 中的 USDT，仅适用于币币/币币杠杆 */
            quoteCurrency: string;
            /** 盈亏结算和保证金币种，如 BTC，仅适用于交割/永续/期权 */
            settlementCurrency: string;
            /** 合约面值，仅适用于交割/永续/期权 */
            contractValue: string;
            /** 合约乘数，仅适用于交割/永续/期权 */
            contractMultiplier: string;
            /** 合约面值计价币种，仅适用于交割/永续/期权 */
            contractValueCurrency: string;
            /** 期权类型，C或P，仅适用于期权 */
            optionType: string;
            /** 行权价格，仅适用于期权 */
            strikePrice: number;
            /** 上线时间，Unix时间戳的毫秒数格式 */
            listTime: string;
            /** 集合竞价结束时间，Unix时间戳的毫秒数格式 */
            auctionEndTime: string;
            /** 产品下线时间 */
            expireTime: string;
            /** 该产品支持的最大杠杆倍数，不适用于币币、期权 */
            leverage: string;
            /** 下单价格精度 */
            tickSize: number;
            /** 下单数量精度 */
            lotSize: number;
            /** 最小下单数量 */
            minSize: number;
            /** 合约类型，linear: 正向合约，inverse: 反向合约 */
            contractType: string;
            /** 合约日期别名 */
            alias: string;
            /** 产品状态 */
            state: string;
            /** 交易规则类型 */
            ruleType: string;
            /** 限价单的单笔最大委托数量 */
            maxLimitSize: number;
            /** 市价单的单笔最大委托数量 */
            maxMarketSize: number;
            /** 限价单的单笔最大美元价值 */
            maxLimitAmount: number;
            /** 市价单的单笔最大美元价值 */
            maxMarketAmount: number;
            /** 时间加权单的单笔最大委托数量 */
            maxTwapSize: number;
            /** 冰山委托的单笔最大委托数量 */
            maxIcebergSize: number;
            /** 计划委托的单笔最大委托数量 */
            maxTriggerSize: number;
            /** 止盈止损市价委托的单笔最大委托数量 */
            maxStopSize: number;
            /** 交割合约是否支持每日结算 */
            futureSettlement: number;
            /** 搜索值 */
            searchValue: string;
        }>;

        /** exchange instrument search params */
        type ExchangeInstrumentSearchParams = CommonType.RecordNullable<
            Pick<
                Api.Exchange.Instrument,
                | 'exchangeCode'
                | 'instrumentType'
                | 'instrumentId'
                | 'underlying'
                | 'instrumentFamily'
                | 'baseCurrency'
                | 'quoteCurrency'
                | 'settlementCurrency'
                | 'contractValue'
                | 'contractMultiplier'
                | 'contractValueCurrency'
                | 'optionType'
                | 'strikePrice'
                | 'listTime'
                | 'auctionEndTime'
                | 'expireTime'
                | 'leverage'
                | 'tickSize'
                | 'lotSize'
                | 'minSize'
                | 'contractType'
                | 'alias'
                | 'state'
                | 'ruleType'
                | 'maxLimitSize'
                | 'maxMarketSize'
                | 'maxLimitAmount'
                | 'maxMarketAmount'
                | 'maxTwapSize'
                | 'maxIcebergSize'
                | 'maxTriggerSize'
                | 'maxStopSize'
                | 'futureSettlement'
                | 'searchValue'
            > &
            Api.Common.CommonSearchParams
        >;

        /** exchange instrument operate params */
        type ExchangeInstrumentOperateParams = CommonType.RecordNullable<
            Pick<
                Api.Exchange.Instrument,
                | 'rowId'
                | 'exchangeCode'
                | 'instrumentType'
                | 'instrumentId'
                | 'underlying'
                | 'instrumentFamily'
                | 'baseCurrency'
                | 'quoteCurrency'
                | 'settlementCurrency'
                | 'contractValue'
                | 'contractMultiplier'
                | 'contractValueCurrency'
                | 'optionType'
                | 'strikePrice'
                | 'listTime'
                | 'auctionEndTime'
                | 'expireTime'
                | 'leverage'
                | 'tickSize'
                | 'lotSize'
                | 'minSize'
                | 'contractType'
                | 'alias'
                | 'state'
                | 'ruleType'
                | 'maxLimitSize'
                | 'maxMarketSize'
                | 'maxLimitAmount'
                | 'maxMarketAmount'
                | 'maxTwapSize'
                | 'maxIcebergSize'
                | 'maxTriggerSize'
                | 'maxStopSize'
                | 'futureSettlement'
                | 'searchValue'
            >
        >;

        /** exchange instrument list */
        type ExchangeInstrumentList = Api.Common.PaginatingQueryRecord<Instrument>;
    }
}