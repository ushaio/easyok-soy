/**
 * K线图数据加载器 - 支持新的setDataLoader API
 */

export interface DataLoaderOptions {
  loadMore: (type: 'forward' | 'backward', data: any) => Promise<{ data: any[]; hasMore: boolean }>;
}

export interface LoadMoreCallbackParams {
  type: 'forward' | 'backward';
  data: any;
  callback: (dataList: any[], more?: boolean) => void;
}

/**
 * 新的setDataLoader API接口
 */
export interface KLineDataLoader {
  getBars: (params: { callback: (dataList: any[]) => void }) => void;
  subscribe?: (params: any) => void;
  unsubscribe?: (params: any) => void;
}

/**
 * 创建符合新API的数据加载器
 */
export function createKLineDataLoader(
  fetchKlineData: (instId: string, period: string) => Promise<any[]>,
  instId: string,
  period: string,
  onLoadingChange?: (loading: boolean) => void
): KLineDataLoader {
  return {
    getBars: ({ callback }) => {
      console.log('数据加载器getBars触发');
      onLoadingChange?.(true);
      
      fetchKlineData(instId, period)
        .then(data => {
          console.log('数据加载器获取到数据:', data.length);
          callback(data);
        })
        .catch(error => {
          console.error('获取数据失败:', error);
          callback([]);
        })
        .finally(() => {
          onLoadingChange?.(false);
        });
    },
    subscribe: (params) => {
      console.log('数据加载器订阅实时数据:', params);
      // 实时数据订阅在组件中通过WebSocket单独处理
    },
    unsubscribe: (params) => {
      console.log('数据加载器取消订阅实时数据:', params);
      // 实时数据取消订阅在组件中通过WebSocket单独处理
    }
  };
}

/**
 * 兼容旧版本的callback格式转换器（保留向后兼容性）
 */
export function createDataLoaderCallback(loader: DataLoaderOptions, onLoadingChange?: (loading: boolean) => void) {
  return ({ type, data, callback }: LoadMoreCallbackParams) => {
    onLoadingChange?.(true);

    loader
      .loadMore(type, data)
      .then(result => {
        callback(result.data, result.hasMore);
      })
      .catch(error => {
        console.error('数据加载失败:', error);
        callback([], false);
      })
      .finally(() => {
        onLoadingChange?.(false);
      });
  };
}

/**
 * 使用示例（新API）：
 *
 * const dataLoader = createKLineDataLoader(
 *   async () => {
 *     // 获取初始数据
 *     return await fetchKlineData(instId, period);
 *   },
 *   async (type, data) => {
 *     // 加载更多数据
 *     if (type === 'backward') {
 *       const result = await fetchMoreKlineData(...);
 *       return { data: result, hasMore: true };
 *     }
 *     return { data: [], hasMore: false };
 *   },
 *   (loading) => {
 *     isLoading.value = loading;
 *   }
 * );
 *
 * // 设置数据加载器
 * klineChart.setDataLoader(dataLoader);
 */
