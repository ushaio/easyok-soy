/**
 * 预警历史API
 */


import { request } from '@/service/request';

/** 获取预警触发历史记录列表 */
export function fetchGetAlertHisList(params?: Api.AlertHis.AlertHisSearchParams) {
    return request<Api.AlertHis.AlertHisList>({
        url: '/alert/alertHis/list',
        method: 'get',
        params
    });
}

/** 新增预警触发历史记录 */
export function fetchCreateAlertHis(data: Api.AlertHis.AlertHisOperateParams) {
    return request<boolean>({
        url: '/alert/alertHis',
        method: 'post',
        data
    });
}

/** 修改预警触发历史记录 */
export function fetchUpdateAlertHis(data: Api.AlertHis.AlertHisOperateParams) {
    return request<boolean>({
        url: '/alert/alertHis',
        method: 'put',
        data
    });
}

/** 批量删除预警触发历史记录 */
export function fetchBatchDeleteAlertHis(ids: CommonType.IdType[]) {
    return request<boolean>({
        url: `/alert/alertHis/${ids.join(',')}`,
        method: 'delete'
    });
}

/** 清空指定预警的历史记录 */
export function fetchClearAlertHistory(alertId: CommonType.IdType) {
    return request<boolean>({
        url: `/alert/alertHis/clear/${alertId}`,
        method: 'delete'
    });
}


