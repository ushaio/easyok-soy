import { request } from '@/service/request';

/** 获取交易品种信息列表 */
export function fetchGetExchangeInstrumentList(params?: Api.Exchange.ExchangeInstrumentSearchParams) {
    return request<Api.Exchange.ExchangeInstrumentList>({
        url: '/exchange/instrument/list',
        method: 'get',
        params
    });
}

/** 新增交易品种信息 */
export function fetchCreateExchangeInstrument(data: Api.Exchange.ExchangeInstrumentOperateParams) {
    return request<boolean>({
        url: '/system/exchangeInstrument',
        method: 'post',
        data
    });
}

/** 修改交易品种信息 */
export function fetchUpdateExchangeInstrument(data: Api.Exchange.ExchangeInstrumentOperateParams) {
    return request<boolean>({
        url: '/system/exchangeInstrument',
        method: 'put',
        data
    });
}

/** 批量删除交易品种信息 */
export function fetchBatchDeleteExchangeInstrument(rowIds: CommonType.IdType[]) {
    return request<boolean>({
        url: `/system/exchangeInstrument/${rowIds.join(',')}`,
        method: 'delete'
    });
}
