import { request } from '@/service/request';

/** 用户预警管理接口 */

/** 查询当前用户的预警列表 */
export function fetchUserAlertList(params?: Api.System.AlertSearchParams) {
  return request<Api.System.AlertList>({
    url: '/alert/user/list',
    method: 'get',
    params
  });
}

/** 获取用户预警详细信息 */
export function fetchUserAlertDetail(id: CommonType.IdType) {
  return request<Api.System.Alert>({
    url: `/alert/user/${id}`,
    method: 'get'
  });
}

/** 创建用户预警(实现配置共享逻辑) */
export function fetchCreateUserAlert(data: Api.System.AlertOperateParams) {
  return request<boolean>({
    url: '/alert/user',
    method: 'post',
    data
  });
}

/** 修改用户预警(仅修改用户个性化配置) */
export function fetchUpdateUserAlert(data: Api.System.AlertOperateParams) {
  return request<boolean>({
    url: '/alert/user',
    method: 'put',
    data
  });
}

/** 启用/停用用户预警 */
export function fetchUpdateUserAlertStatus(id: CommonType.IdType, status: '0' | '1') {
  return request<boolean>({
    url: `/alert/user/${id}/status`,
    method: 'put',
    data: { status }
  });
}

/** 删除用户预警(实现引用计数管理) */
export function fetchDeleteUserAlerts(ids: CommonType.IdType[]) {
  return request<boolean>({
    url: `/alert/user/${ids.join(',')}`,
    method: 'delete'
  });
}

/** 导出用户预警列表 */
export function fetchExportUserAlerts(params?: Api.System.AlertSearchParams) {
  return request<Blob>({
    url: '/alert/user/export',
    method: 'post',
    data: params,
    responseType: 'blob'
  });
}

/** 预警历史接口 */

/** 查询预警触发历史 */
export function fetchAlertHistoryList(params?: Api.AlertHis.AlertHisSearchParams) {
  return request<Api.AlertHis.AlertHisList>({
    url: '/alert/history/list',
    method: 'get',
    params
  });
}

/** 获取预警历史详情 */
export function fetchAlertHistoryDetail(id: CommonType.IdType) {
  return request<Api.AlertHis.AlertHis>({
    url: `/alert/history/${id}`,
    method: 'get'
  });
}

/** 导出预警历史 */
export function fetchExportAlertHistory(params?: Api.AlertHis.AlertHisSearchParams) {
  return request<Blob>({
    url: '/alert/history/export',
    method: 'post',
    data: params,
    responseType: 'blob'
  });
}

/** 配置管理接口（管理员用） */

/** 查询预警配置列表 */
export function fetchAlertConfigList(params?: Api.System.AlertSearchParams) {
  return request<Api.System.AlertList>({
    url: '/alert/config/list',
    method: 'get',
    params
  });
}

/** 获取配置详情 */
export function fetchAlertConfigDetail(id: CommonType.IdType) {
  return request<Api.System.Alert>({
    url: `/alert/config/${id}`,
    method: 'get'
  });
}

/** 清理无引用的配置 */
export function fetchCleanupUnusedConfigs() {
  return request<{ cleanupCount: number }>({
    url: '/alert/config/cleanup',
    method: 'delete'
  });
}

/** 测试和工具接口 */

/** 测试发送预警消息 */
export function fetchTestSendAlert(data: { alertUserId: CommonType.IdType; notifyTypes?: string[] }) {
  return request<boolean>({
    url: '/alert/test/send',
    method: 'post',
    data
  });
}

/** 获取预警统计信息 */
export function fetchAlertStatistics() {
  return request<{
    total: number;
    active: number;
    triggered: number;
    success: number;
    failed: number;
    pending: number;
  }>({
    url: '/alert/statistics',
    method: 'get'
  });
}

/** 处理预警触发（模拟预警系统触发） */
export function fetchTriggerAlert(data: {
  alertUserId: CommonType.IdType;
  triggerValue: number;
  message?: string;
}) {
  return request<boolean>({
    url: '/alert/trigger',
    method: 'post',
    data
  });
}

/** 批量处理预警触发 */
export function fetchBatchTriggerAlerts(alerts: Array<{
  alertUserId: CommonType.IdType;
  triggerValue: number;
  message?: string;
}>) {
  return request<{ successCount: number; failCount: number }>({
    url: '/alert/trigger/batch',
    method: 'post',
    data: { alerts }
  });
}

/** 获取加密货币实时价格 */
export function fetchGetCryptoPrice(instId: string) {
  return request<{
    instId: string;
    last: string;
    lastSz: string;
    askPx: string;
    askSz: string;
    bidPx: string;
    bidSz: string;
    open24h: string;
    high24h: string;
    low24h: string;
    volCcy24h: string;
    vol24h: string;
    ts: string;
    sodUtc0: string;
    sodUtc8: string;
  }>({
    url: `/market/price/${instId}`,
    method: 'get'
  });
}

/** 资产预警接口 */

/** 获取资产预警列表 */
export function fetchAssetAlertList(params?: Api.AssetAlert.AssetAlertSearchParams) {
  return request<Api.AssetAlert.AssetAlertList>({
    url: '/asset-alert/list',
    method: 'get',
    params
  });
}

/** 创建资产预警 */
export function fetchCreateAssetAlert(data: Api.AssetAlert.AssetAlertOperateParams) {
  return request<boolean>({
    url: '/asset-alert',
    method: 'post',
    data
  });
}

/** 更新资产预警 */
export function fetchUpdateAssetAlert(data: Api.AssetAlert.AssetAlertOperateParams) {
  return request<boolean>({
    url: '/asset-alert',
    method: 'put',
    data
  });
}

/** 删除资产预警 */
export function fetchDeleteAssetAlert(id: string) {
  return request<boolean>({
    url: `/asset-alert/${id}`,
    method: 'delete'
  });
}

/** 获取资产信息 */
export function fetchAssetInfo() {
  return request<Api.AssetAlert.AssetInfo>({
    url: '/asset-alert/asset-info',
    method: 'get'
  });
}

/** 获取资产分布 */
export function fetchAssetDistribution() {
  return request<Api.AssetAlert.AssetDistribution[]>({
    url: '/asset-alert/asset-distribution',
    method: 'get'
  });
}

/** 兼容性接口 - 保持向后兼容 */

/** @deprecated 使用 fetchUserAlertList 替代 */
export function fetchGetAlertList(params?: Api.System.AlertSearchParams) {
  return fetchUserAlertList(params);
}

/** @deprecated 使用 fetchCreateUserAlert 替代 */
export function fetchCreateAlert(data: Api.System.AlertOperateParams) {
  return fetchCreateUserAlert(data);
}

/** @deprecated 使用 fetchUpdateUserAlert 替代 */
export function fetchUpdateAlert(data: Api.System.AlertOperateParams) {
  return fetchUpdateUserAlert(data);
}

/** @deprecated 使用 fetchUpdateUserAlertStatus 替代 */
export function fetchUpdateAlertStatus(id: CommonType.IdType, status: string) {
  return fetchUpdateUserAlertStatus(id, status as '0' | '1');
}

/** @deprecated 使用 fetchDeleteUserAlerts 替代 */
export function fetchBatchDeleteAlert(ids: CommonType.IdType[]) {
  return fetchDeleteUserAlerts(ids);
}

/** @deprecated 使用 fetchAlertHistoryList 替代 */
export function fetchGetAlertHistoryList(params?: Api.AlertHis.AlertHisSearchParams) {
  return fetchAlertHistoryList(params);
}