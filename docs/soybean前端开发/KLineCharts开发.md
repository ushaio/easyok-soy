## 历史k线加载触发机制

🎮 触发条件总结

  历史K线数据加载自动触发的条件：

  1. 用户滚动到数据边界

    - from === 0 → 滚动到最左边，触发forward加载
    - to === totalBarCount →
  滚动到最右边，触发backward加载
  2. 必要条件检查

    - this._dataLoadMore.forward === true →
  还有更多历史数据
    - !this._loading → 当前没有正在加载
    - isValid(this._dataLoader) → DataLoader已设置
  3. 触发时机

    - 立即触发：一旦滚动到边界就触发
    - 防抖机制：通过_loading标志防止重复加载

  🚀 在Demo中实现该机制

  class SmartKLineLoader implements DataLoader {
    private loading = false

    async getBars(params: DataLoaderGetBarsParams) {        
      const { type, timestamp, callback } = params
    
      console.log(`🔄 触发数据加载: type=${type}, 
  timestamp=${timestamp}`)

      // 防止重复加载
      if (this.loading) {
        console.log('⚠️ 正在加载中，跳过')
        return
      }
    
      this.loading = true
    
      try {
        let data: KLineData[] = []
        let hasMore: DataLoadMore = false
    
        switch (type) {
          case 'init':
            // 初始加载
            data = await this.loadInitialData()
            hasMore = { forward: true, backward: false }    
            break
    
          case 'forward':
            // 用户滚动到左边界，加载更早的历史数据
            console.log('📈 
  用户滚动到左边界，加载历史数据')
            data = await this.loadHistoryData(timestamp)    
            hasMore = { forward: data.length > 0,
  backward: false }
            break

          case 'backward':
            // 用户滚动到右边界，加载更新的数据
            console.log('📊 
  用户滚动到右边界，加载最新数据')
            data = await this.loadLatestData(timestamp)     
            hasMore = { forward: false, backward:
  data.length > 0 }
            break
        }

        // 通过callback返回数据，组件会自动处理
        callback(data, hasMore)
    
      } finally {
        this.loading = false
      }
    }
  }

  📝 关键实现要点

  1. 正确设置hasMore标志
    // 告诉组件是否还有更多数据
    callback(data, {

    forward: true,   // 还有更早的历史数据
    backward: false  // 没有更新的数据
  })

  2. 基于时间戳加载
    async loadHistoryData(timestamp: number | null) {

    // timestamp是当前最早数据的时间戳
    // 加载比这个时间更早的数据
    const historyData = this.allData.filter(d =>
  d.timestamp < timestamp)
    return historyData.slice(-100)  // 返回100条
  }

  3. 监听滚动事件（可选）
    // 可以监听滚动事件做额外处理
    chart.subscribeAction('onVisibleRangeChange', (range)     
    => {

    console.log('可视范围变化:', range)
    // 可以在这里做预加载等优化
  })

  🎯 触发效果演示

  用户操作：向左拖动图表
  ↓
  控制台输出：
  🔄 触发数据加载: type=forward, timestamp=1517846400000    
  📈 用户滚动到左边界，加载历史数据
  ✅ 加载100条历史数据完成

  用户操作：继续向左拖动
  ↓
  控制台输出：
  🔄 触发数据加载: type=forward, timestamp=1515846400000    
  📈 用户滚动到左边界，加载历史数据
  ✅ 加载100条历史数据完成

  用户操作：滚动到最左边
  ↓
  控制台输出：
  🔄 触发数据加载: type=forward, timestamp=1513846400000    
  📈 用户滚动到左边界，加载历史数据
  ⚠️ 没有更多历史数据了

  这就是源码中历史K线数据加载的完整触发机制 -
  完全自动化，用户只需滚动即可！