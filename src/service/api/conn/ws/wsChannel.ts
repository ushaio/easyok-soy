import { request } from '@/service/request';

/** 获取websocket频道列列表 */
export function fetchGetWsChannelList(params?: Api.Conn.WsChannelSearchParams) {
  return request<Api.Conn.WsChannelList>({
    url: '/conn/wsChannel/list',
    method: 'get',
    params
  });
}

/** 新增websocket频道列 */
export function fetchCreateWsChannel(data: Api.Conn.WsChannelOperateParams) {
  return request<boolean>({
    url: '/conn/wsChannel',
    method: 'post',
    data
  });
}

/** 修改websocket频道列 */
export function fetchUpdateWsChannel(data: Api.Conn.WsChannelOperateParams) {
  return request<boolean>({
    url: '/conn/wsChannel',
    method: 'put',
    data
  });
}

/** 批量删除websocket频道列 */
export function fetchBatchDeleteWsChannel(rowIds: CommonType.IdType[]) {
  return request<boolean>({
    url: `/conn/wsChannel/${rowIds.join(',')}`,
    method: 'delete'
  });
}
