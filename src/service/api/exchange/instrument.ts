import { request } from '@/service/request';

/** 获取交易品种信息列表 */
export function fetchGetExchangeInstrumentList(params?: Api.Exchange.InstrumentSearchParams) {
    return request<Api.Exchange.InstrumentList>({
        url: '/exchange/instrument/list',
        method: 'get',
        params
    });
}

/** 新增交易品种信息 */
export function fetchCreateExchangeInstrument(data: Api.Exchange.InstrumentOperateParams) {
    return request<boolean>({
        url: '/exchange/instrument',
        method: 'post',
        data
    });
}

/** 修改交易品种信息 */
export function fetchUpdateExchangeInstrument(data: Api.Exchange.InstrumentOperateParams) {
    return request<boolean>({
        url: '/exchange/instrument',
        method: 'put',
        data
    });
}

/** 批量删除交易品种信息 */
export function fetchBatchDeleteExchangeInstrument(rowIds: CommonType.IdType[]) {
    return request<boolean>({
        url: `/exchange/instrument/${rowIds.join(',')}`,
        method: 'delete'
    });
}
