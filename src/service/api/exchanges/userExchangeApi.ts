import { request } from '@/service/request';

/** 获取用户api数据维护列表 */
export function fetchGetExchangeApiList(params?: Api.User.ExchangeApiSearchParams) {
    return request<Api.User.ExchangeApiList>({
        url: '/user/exchangeApi/list',
        method: 'get',
        params
    });
}

/** 新增用户api数据维护 */
export function fetchCreateExchangeApi(data: Api.User.ExchangeApiOperateParams) {
    return request<boolean>({
        url: '/user/exchangeApi',
        method: 'post',
        data
    });
}

/** 修改用户api数据维护 */
export function fetchUpdateExchangeApi(data: Api.User.ExchangeApiOperateParams) {
    return request<boolean>({
        url: '/user/exchangeApi',
        method: 'put',
        data
    });
}

