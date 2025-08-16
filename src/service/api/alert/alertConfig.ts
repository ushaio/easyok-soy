import { request } from '@/service/request';

/** 用户预警管理接口 */

/** 查询当前用户的预警列表 */
export function fetchUserAlertList(params?: Api.Alert.AlertSearchParams) {
  return request<Api.Alert.AlertList>({
    url: '/alert/user/list',
    method: 'get',
    params
  });
}


/** 创建用户预警(实现配置共享逻辑) */
export function fetchCreateUserAlert(data: Api.Alert.AlertOperateParams) {
  return request<boolean>({
    url: '/alert/user',
    method: 'post',
    data
  });
}

/** 修改用户预警(仅修改用户个性化配置) */
export function fetchUpdateUserAlert(data: Api.Alert.AlertOperateParams) {
  return request<boolean>({
    url: '/alert/user',
    method: 'put',
    data
  });
}


/** 删除用户预警(实现引用计数管理) */
export function fetchDeleteUserAlerts(ids: CommonType.IdType[]) {
  return request<boolean>({
    url: `/alert/user/${ids.join(',')}`,
    method: 'delete'
  });
}

/** 获取用户预警详情 */
export function fetchUserAlertDetail(id: CommonType.IdType) {
  return request<Api.Alert.AlertConfig>({
    url: `/alert/user/${id}`,
    method: 'get'
  });
}

/** 预警历史接口 */

/** 查询预警触发历史 */
export function fetchAlertHistoryList(params?: Api.Alert.AlertHisSearchParams) {
  return request<Api.Alert.AlertHisList>({
    url: '/alert/history/list',
    method: 'get',
    params
  });
}

/** 获取预警历史详情 */
export function fetchAlertHistoryDetail(id: CommonType.IdType) {
  return request<Api.Alert.AlertHis>({
    url: `/alert/history/${id}`,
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

/** 测试发送预警通知 */
export function fetchTestSendAlert(data: Api.Alert.TestSendParams) {
  return request<boolean>({
    url: '/alert/test/send',
    method: 'post',
    data
  });
}


