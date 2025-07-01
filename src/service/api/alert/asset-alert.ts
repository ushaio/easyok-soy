import { request } from '@/service/request';

/** 获取资产预警列表 */
export function fetchGetAssetAlertList(params?: Api.AssetAlert.AssetAlertSearchParams) {
    return request<Api.AssetAlert.AssetAlertList>({
        url: '/sm/asset-alert/list',
        method: 'get',
        params
    });
}

/** 新增资产预警 */
export function fetchCreateAssetAlert(data: Api.AssetAlert.AssetAlertOperateParams) {
    return request<boolean>({
        url: '/sm/asset-alert',
        method: 'post',
        data
    });
}

/** 修改资产预警 */
export function fetchUpdateAssetAlert(data: Api.AssetAlert.AssetAlertOperateParams) {
    return request<boolean>({
        url: '/sm/asset-alert',
        method: 'put',
        data
    });
}

/** 更新资产预警状态 */
export function fetchUpdateAssetAlertStatus(id: CommonType.IdType, status: string) {
    return request<boolean>({
        url: '/sm/asset-alert/status',
        method: 'put',
        data: { id, status }
    });
}

/** 获取用户资产信息 */
export function fetchGetAssetInfo() {
    return request<Api.AssetAlert.AssetInfo>({
        url: '/sm/asset/info',
        method: 'get'
    });
}

/** 获取用户资产分布 */
export function fetchGetAssetDistribution() {
    return request<Api.AssetAlert.AssetDistribution[]>({
        url: '/sm/asset/distribution',
        method: 'get'
    });
}

/** 批量删除资产预警 */
export function fetchBatchDeleteAssetAlert(ids: CommonType.IdType[]) {
    return request<boolean>({
        url: `/sm/asset-alert/${ids.join(',')}`,
        method: 'delete'
    });
}

/** 获取资产预警详情 */
export function fetchGetAssetAlertDetail(id: CommonType.IdType) {
    return request<Api.AssetAlert.AssetAlert>({
        url: `/sm/asset-alert/${id}`,
        method: 'get'
    });
}