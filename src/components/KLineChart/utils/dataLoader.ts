/**
 * K线图数据加载器 - 提供Promise-based API封装
 */

export interface DataLoaderOptions {
    loadMore: (type: 'forward' | 'backward', data: any) => Promise<{ data: any[], hasMore: boolean }>;
}

export interface LoadMoreCallbackParams {
    type: 'forward' | 'backward';
    data: any;
    callback: (dataList: any[], more?: boolean) => void;
}

/**
 * 将Promise-based的数据加载器转换为klinecharts的callback格式
 */
export function createDataLoaderCallback(
    loader: DataLoaderOptions,
    onLoadingChange?: (loading: boolean) => void
) {
    return ({ type, data, callback }: LoadMoreCallbackParams) => {
        // 通知开始加载
        onLoadingChange?.(true);
        
        loader.loadMore(type, data)
            .then(result => {
                callback(result.data, result.hasMore);
            })
            .catch(error => {
                console.error('数据加载失败:', error);
                callback([], false);
            })
            .finally(() => {
                // 通知加载结束
                onLoadingChange?.(false);
            });
    };
}

/**
 * 使用示例：
 * 
 * const dataLoader = {
 *     loadMore: async (type, data) => {
 *         if (type === 'backward') {
 *             const result = await fetchKlineData(...);
 *             return { data: result, hasMore: true };
 *         }
 *         return { data: [], hasMore: false };
 *     }
 * };
 * 
 * klineChart.setLoadMoreDataCallback(
 *     createDataLoaderCallback(dataLoader, (loading) => {
 *         isLoading.value = loading;
 *     })
 * );
 */ 