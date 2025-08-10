/**
 * Namespace Api
 *
 * All backend api type
 */
declare namespace Api {
    /**
     * namespace ExchangeBalanceDtl
     *
     * backend api module: "ExchangeBalanceDtl"
     */
    namespace Exchange {
        /** exchange balance dtl */
        type ExchangeBalanceDtl = Common.CommonRecord<{
            /** 主键ID */
            id: CommonType.IdType;
            /** 用户ID */
            userId: CommonType.IdType;
            /** 交易所编码 */
            exchangeCode: string;
            /** 币种 */
            ccy: string;
            /** 币种总权益 */
            ccyEq: number;
            /** 币种余额 */
            cashBal: number;
            /** 可用保证金 适用于合约模式/跨币种保证金模式/组合保证金模式 */
            availMargin: number;
            /** 可用余额 */
            availBal: number;
            /** 币种权益美金价值（实时余额） */
            ccyEqUsd: number;
            /** 现货开仓成本价 单位 USD */
            openAvgPrice: number;
            /** 现货累计成本价 单位 USD */
            avgPrice: number;
            /** 现货未实现收益，单位 USD */
            spotUpl: number;
            /** 现货未实现收益率 */
            spotUplRatio: number;
            /** 现货累计收益，单位 USD */
            totalPnl: number;
            /** 现货累计收益率 */
            totalPnlRatio: number;
        }>;

        /** exchange balance dtl search params */
        type ExchangeBalanceDtlSearchParams = CommonType.RecordNullable<
            Pick<
                Api.Exchange.ExchangeBalanceDtl,
                | 'userId'
                | 'exchangeCode'
                | 'ccy'
                | 'ccyEq'
                | 'cashBal'
                | 'availMargin'
                | 'availBal'
                | 'ccyEqUsd'
                | 'openAvgPrice'
                | 'avgPrice'
                | 'spotUpl'
                | 'spotUplRatio'
                | 'totalPnl'
                | 'totalPnlRatio'
            > &
            Api.Common.CommonSearchParams
        >;

        /** exchange balance dtl operate params */
        type ExchangeBalanceDtlOperateParams = CommonType.RecordNullable<
            Pick<
                Api.Exchange.ExchangeBalanceDtl,
                | 'id'
                | 'userId'
                | 'exchangeCode'
                | 'ccy'
                | 'ccyEq'
                | 'cashBal'
                | 'availMargin'
                | 'availBal'
                | 'ccyEqUsd'
                | 'openAvgPrice'
                | 'avgPrice'
                | 'spotUpl'
                | 'spotUplRatio'
                | 'totalPnl'
                | 'totalPnlRatio'
            >
        >;

        /** exchange balance dtl list */
        type ExchangeBalanceDtlList = Api.Common.PaginatingQueryRecord<ExchangeBalanceDtl>;
    }
}
