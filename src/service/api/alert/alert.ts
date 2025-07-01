import { request } from '@/service/request';

/** 获取预警表列表 */
export function fetchGetAlertList(params?: Api.Alert.AlertSearchParams) {
  return request<Api.Alert.AlertList>({
    url: '/sm/alert/list',
    method: 'get',
    params
  });
}

/** 新增预警表 */
export function fetchCreateAlert(data: Api.Alert.AlertOperateParams) {
  return request<boolean>({
    url: '/sm/alert',
    method: 'post',
    data
  });
}

/** 修改预警表 */
export function fetchUpdateAlert(data: Api.Alert.AlertOperateParams) {
  return request<boolean>({
    url: '/sm/alert',
    method: 'put',
    data
  });
}

/** 更新预警状态 */
export function fetchUpdateAlertStatus(id: CommonType.IdType, status: string) {
  return request<boolean>({
    url: '/sm/alert/status',
    method: 'put',
    data: { id, status }
  });
}

/** 获取加密货币实时价格 */
export function fetchGetCryptoPrice(instId: string) {
  return request<Api.Alert.CryptoPriceInfo>({
    url: `/sm/market/price/${instId}`,
    method: 'get'
  });
}

/** 批量删除预警表 */
export function fetchBatchDeleteAlert(ids: CommonType.IdType[]) {
  return request<boolean>({
    url: `/sm/alert/${ids.join(',')}`,
    method: 'delete'
  });
}

/** 获取预警历史记录列表 */
export function fetchGetAlertHistoryList(params?: Api.Common.CommonSearchParams) {
  return request<Api.Common.CommonList<Api.Alert.AlertHistoryRecord>>({
    url: '/sm/alert/history/list',
    method: 'get',
    params
  });
}
