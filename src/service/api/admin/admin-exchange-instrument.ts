import { request } from '@/service/request';

/** 获取交易品种维护列表 */
export function fetchGetAdminExchangeInstrumentList(params?: Api.Admin.AdminExchangeInstrumentSearchParams) {
  return request<Api.Admin.AdminExchangeInstrumentList>({
    url: '/admin/adminExchangeInstrument/list',
    method: 'get',
    params
  });
}

/** 获取交易品种维护详情 */
export function getAdminExchangeInstrumentDetail(rowId: CommonType.IdType) {
  return request<Api.Admin.AdminExchangeInstrument>({
    url: `/admin/adminExchangeInstrument/${rowId}`,
    method: 'get'
  });
}

/** 新增交易品种维护 */
export function fetchCreateAdminExchangeInstrument(data: Api.Admin.AdminExchangeInstrumentOperateParams) {
  return request<boolean>({
    url: '/admin/adminExchangeInstrument',
    method: 'post',
    data
  });
}

/** 修改交易品种维护 */
export function fetchUpdateAdminExchangeInstrument(data: Api.Admin.AdminExchangeInstrumentOperateParams) {
  return request<boolean>({
    url: '/admin/adminExchangeInstrument',
    method: 'put',
    data
  });
}

/** 批量删除交易品种维护 */
export function fetchBatchDeleteAdminExchangeInstrument(rowIds: CommonType.IdType[]) {
  return request<boolean>({
    url: `/admin/adminExchangeInstrument/${rowIds.join(',')}`,
    method: 'delete'
  });
}

/** 同步数据 */
export function fetchSyncAdminExchangeInstrument(data?: Api.Admin.AdminExchangeInstrumentSyncParams) {
  return request<boolean>({
    url: '/admin/adminExchangeInstrument/sync',
    method: 'post',
    data
  });
}
