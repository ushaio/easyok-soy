import { request } from '@/service/request';

/** 获取websocket频道列列表 */
export function fetchGetWsList(params?: Api.Conn.SmWsSearchParams) {
  return request<Api.Conn.SmWsList>({
    url: '/conn/ws/wsList',
    method: 'get',
    params
  });
}

/** 获取websocket订阅渠道列表 */
export function fetchGetWsChannelList(params?: Api.Conn.SmWsChannelSearchParams) {
  return request<Api.Conn.SmWsChannelList>({
    url: '/conn/ws/channelList',
    method: 'get',
    params
  });
}

// ------------------------------------------------------------

/** 新增websocket频道列 */
export function fetchCreateWsChannel(data: Api.Conn.SmWsChannelOperateParams) {
  return request<boolean>({
    url: '/conn/ws/channel',
    method: 'post',
    data
  });
}

/** 修改websocket频道列 */
export function fetchUpdateWsChannel(data: Api.Conn.SmWsChannelOperateParams) {
  return request<boolean>({
    url: '/conn/ws/channel',
    method: 'put',
    data
  });
}

/** 批量删除websocket频道列 */
export function fetchBatchDeleteWsChannel(rowIds: CommonType.IdType[]) {
  return request<boolean>({
    url: `/conn/ws/channel/${rowIds.join(',')}`,
    method: 'delete'
  });
}
