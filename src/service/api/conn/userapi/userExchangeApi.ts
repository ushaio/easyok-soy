import { request } from '@/service/request';

/** 获取用户交易所API配置列表 */
export function fetchGetUserExchangeApiList(params?: Api.Conn.UserExchangeApiSearchParams) {
  return request<Api.Conn.UserExchangeApiList>({
    url: '/conn/userapi/list',
    method: 'get',
    params
  });
}

/** 获取用户交易所API配置详情 */
export function fetchGetUserExchangeApiDetail(id: CommonType.IdType) {
  return request<Api.Conn.UserExchangeApi>({
    url: `/conn/userapi/${id}`,
    method: 'get'
  });
}

/** 新增用户交易所API配置 */
export function fetchCreateUserExchangeApi(data: Api.Conn.UserExchangeApiOperateParams) {
  return request<boolean>({
    url: '/conn/userapi',
    method: 'post',
    data
  });
}

/** 修改用户交易所API配置 */
export function fetchUpdateUserExchangeApi(data: Api.Conn.UserExchangeApiOperateParams) {
  return request<boolean>({
    url: '/conn/userapi',
    method: 'put',
    data
  });
}

/** 删除用户交易所API配置 */
export function fetchBatchDeleteUserExchangeApi(rowIds: CommonType.IdType[]) {
  return request<boolean>({
    url: `/conn/userapi/${rowIds.join(',')}`,
    method: 'delete'
  });
}

/** 导出用户交易所API配置列表 */
export function fetchExportUserExchangeApiList(params?: Api.Conn.UserExchangeApiSearchParams) {
  return request<Blob>({
    url: '/conn/userapi/export',
    method: 'post',
    data: params,
    responseType: 'blob'
  });
}

/** 刷新用户API缓存 */
export function fetchRefreshUserApiCache(userId: CommonType.IdType) {
  return request<boolean>({
    url: `/conn/userapi/cache/refresh/${userId}`,
    method: 'post'
  });
}

/** 预热所有用户API缓存 */
export function fetchPreloadUserApiCache() {
  return request<boolean>({
    url: '/conn/userapi/cache/preload',
    method: 'post'
  });
}

/** 检查用户API配置有效性 */
export function fetchCheckUserApiValidity(userId: CommonType.IdType, exchangeCode: string) {
  return request<boolean>({
    url: `/conn/userapi/check/${userId}/${exchangeCode}`,
    method: 'get'
  });
}

/** 获取用户API配置统计 */
export function fetchGetUserApiStats(userId: CommonType.IdType) {
  return request<Record<string, string>>({
    url: `/conn/userapi/stats/${userId}`,
    method: 'get'
  });
}

/** 切换API状态 */
export function fetchSwitchUserApiStatus(userId: CommonType.IdType, exchangeCode: string, status: string) {
  return request<boolean>({
    url: `/conn/userapi/switch/${userId}/${exchangeCode}`,
    method: 'put',
    data: { status }
  });
}