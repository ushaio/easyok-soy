import { request } from '@/service/request';

/** 获取交易所余额信息（用于查看现货）列表 */
export function fetchGetExchangeBalanceDtlList(params?: Api.Exchange.ExchangeBalanceDtlSearchParams) {
    return request<Api.Exchange.ExchangeBalanceDtlList>({
        url: '/exchange/balanceDtl/list',
        method: 'get',
        params
    });
}

/** 新增交易所余额信息（用于查看现货） */
export function fetchCreateExchangeBalanceDtl(data: Api.Exchange.ExchangeBalanceDtlOperateParams) {
    return request<boolean>({
        url: '/exchange/exchangeBalanceDtl',
        method: 'post',
        data
    });
}

/** 修改交易所余额信息（用于查看现货） */
export function fetchUpdateExchangeBalanceDtl(data: Api.Exchange.ExchangeBalanceDtlOperateParams) {
    return request<boolean>({
        url: '/exchange/exchangeBalanceDtl',
        method: 'put',
        data
    });
}

/** 批量删除交易所余额信息（用于查看现货） */
export function fetchBatchDeleteExchangeBalanceDtl(ids: CommonType.IdType[]) {
    return request<boolean>({
        url: `/exchange/balanceDtl/${ids.join(',')}`,
        method: 'delete'
    });
}
