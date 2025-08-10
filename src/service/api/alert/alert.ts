import { request } from '@/service/request';

/** 获取预警表列表 */
export function fetchGetAlertList(params?: Api.Alert.AlertSearchParams) {
  return request<Api.Alert.AlertList>({
    url: '/alert/list',
    method: 'get',
    params
  });
}

/** 新增预警表 */
export function fetchCreateAlert(data: Api.Alert.AlertOperateParams) {
  return request<boolean>({
    url: '/alert',
    method: 'post',
    data
  });
}

/** 修改预警表 */
export function fetchUpdateAlert(data: Api.Alert.AlertOperateParams) {
  return request<boolean>({
    url: '/alert',
    method: 'put',
    data
  });
}

/** 更新预警状态 */
export function fetchUpdateAlertStatus(id: CommonType.IdType, status: string) {
  return request<boolean>({
    url: '/alert/status',
    method: 'put',
    data: { id, status }
  });
}

/** 获取加密货币实时价格 */
export function fetchGetCryptoPrice(instId: string) {
  return request<Api.Alert.CryptoPriceInfo>({
    url: `/market/price/${instId}`,
    method: 'get'
  });
}

/** 批量删除预警表 */
export function fetchBatchDeleteAlert(ids: CommonType.IdType[]) {
  return request<boolean>({
    url: `/alert/${ids.join(',')}`,
    method: 'delete'
  });
}

/** 获取预警历史记录列表 */
export function fetchGetAlertHistoryList(params?: Api.Common.CommonSearchParams) {
  return request<Api.Common.CommonList<Api.Alert.AlertHistoryRecord>>({
    url: '/alert/history/list',
    method: 'get',
    params
  });
}

/** 测试发送预警通知 */
export function fetchTestSendAlert(data: Api.Alert.TestSendParams) {
  return request<boolean>({
    url: '/alert/testSend',
    method: 'post',
    data
  });
}
