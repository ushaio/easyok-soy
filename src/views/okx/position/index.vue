<template>
  <div class="position-container">
    <!-- 资产总览卡片 -->
    <n-card class="asset-card" title="资产总览" hoverable>
      <n-grid :cols="4" :x-gap="12">
        <n-gi>
          <n-statistic label="总资产(USDT)" :value="totalAsset.toFixed(2)" />
        </n-gi>
        <n-gi>
          <n-statistic label="可用余额" :value="availableBalance.toFixed(2)" />
        </n-gi>
        <n-gi>
          <n-statistic label="持仓资产" :value="positionAsset.toFixed(2)" />
        </n-gi>
        <n-gi>
          <n-statistic label="未实现盈亏" :value="unrealizedPnl.toFixed(2)" :label-style="{ color: unrealizedPnl >= 0 ? 'green' : 'red' }" />
        </n-gi>
      </n-grid>
    </n-card>

    <!-- 操作栏 -->
    <div class="operation-bar">
      <n-space>
        <n-button type="primary" @click="refreshData">
          <template #icon>
            <n-icon><ReloadOutlined /></n-icon>
          </template>
          刷新数据
        </n-button>
        <n-input v-model:value="searchValue" placeholder="搜索币种" clearable style="width: 200px">
          <template #prefix>
            <n-icon><SearchOutlined /></n-icon>
          </template>
        </n-input>
      </n-space>
    </div>

    <!-- 持仓列表 -->
    <n-card title="持仓列表" class="position-list">
      <n-data-table
        :columns="columns"
        :data="filteredPositions"
        :loading="loading"
        :pagination="pagination"
        :row-key="row => row.id"
        striped
      />
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { h, ref, computed, onMounted } from 'vue'
import { 
  NCard, 
  NDataTable, 
  NButton, 
  NSpace, 
  NInput, 
  NIcon, 
  NStatistic, 
  NGrid, 
  NGi,
  NTag,
  useMessage
} from 'naive-ui'
import type { DataTableColumns } from 'naive-ui'
// 使用Ant Design图标
import { SearchOutlined, ReloadOutlined } from '@vicons/antd'

// 消息提示
const message = useMessage()

// 资产数据
const totalAsset = ref(25680.45)
const availableBalance = ref(12350.75)
const positionAsset = ref(13329.70)
const unrealizedPnl = ref(458.32)

// 表格数据
const loading = ref(false)
const searchValue = ref('')

// 分页配置
const pagination = ref({
  page: 1,
  pageSize: 10,
  showSizePicker: true,
  pageSizes: [10, 20, 30, 50],
  onChange: (page: number) => {
    pagination.value.page = page
  },
  onUpdatePageSize: (pageSize: number) => {
    pagination.value.pageSize = pageSize
    pagination.value.page = 1
  }
})

// 持仓数据类型定义
interface Position {
  id: number
  symbol: string
  fullName: string
  amount: number
  availableAmount: number
  averagePrice: number
  currentPrice: number
  value: number
  pnl: number
  pnlPercentage: number
  leverage: number
}

// 持仓数据
const positions = ref<Position[]>([
  {
    id: 1,
    symbol: 'BTC',
    fullName: '比特币',
    amount: 0.23,
    availableAmount: 0.23,
    averagePrice: 35420.5,
    currentPrice: 37280.8,
    value: 8574.58,
    pnl: 428.36,
    pnlPercentage: 5.26,
    leverage: 1
  },
  {
    id: 2,
    symbol: 'ETH',
    fullName: '以太坊',
    amount: 1.85,
    availableAmount: 1.85,
    averagePrice: 2245.6,
    currentPrice: 2280.3,
    value: 4218.56,
    pnl: 64.35,
    pnlPercentage: 1.55,
    leverage: 1
  },
  {
    id: 3,
    symbol: 'SOL',
    fullName: '索拉纳',
    amount: 16.5,
    availableAmount: 15.2,
    averagePrice: 32.7,
    currentPrice: 30.4,
    value: 501.6,
    pnl: -38.02,
    pnlPercentage: -7.05,
    leverage: 1
  },
  {
    id: 4,
    symbol: 'DOGE',
    fullName: '狗狗币',
    amount: 2500,
    availableAmount: 2500,
    averagePrice: 0.0125,
    currentPrice: 0.0132,
    value: 33,
    pnl: 17.5,
    pnlPercentage: 5.6,
    leverage: 1
  },
])

// 过滤后的数据
const filteredPositions = computed(() => {
  if (!searchValue.value) return positions.value
  return positions.value.filter(item => 
    item.symbol.toLowerCase().includes(searchValue.value.toLowerCase()) ||
    item.fullName.includes(searchValue.value)
  )
})

// 表格列定义
const columns = ref<DataTableColumns<Position>>([
  {
    title: '币种',
    key: 'symbol',
    render(row) {
      return h('div', { style: 'display: flex; align-items: center;' }, [
        h('span', { style: 'font-weight: bold; margin-right: 8px;' }, row.symbol),
        h('span', { style: 'color: #999; font-size: 12px;' }, row.fullName)
      ])
    }
  },
  {
    title: '数量',
    key: 'amount',
    align: 'right',
    render(row) {
      return h('span', {}, row.amount.toFixed(6))
    }
  },
  {
    title: '可用数量',
    key: 'availableAmount',
    align: 'right',
    render(row) {
      return h('span', {}, row.availableAmount.toFixed(6))
    }
  },
  {
    title: '开仓均价(USDT)',
    key: 'averagePrice',
    align: 'right',
    render(row) {
      return h('span', {}, row.averagePrice.toFixed(2))
    }
  },
  {
    title: '当前价格(USDT)',
    key: 'currentPrice',
    align: 'right',
    render(row) {
      return h('span', {}, row.currentPrice.toFixed(2))
    }
  },
  {
    title: '价值(USDT)',
    key: 'value',
    align: 'right',
    render(row) {
      return h('span', {}, row.value.toFixed(2))
    }
  },
  {
    title: '杠杆',
    key: 'leverage',
    align: 'right',
    render(row) {
      return h('span', {}, `${row.leverage}x`)
    }
  },
  {
    title: '未实现盈亏',
    key: 'pnl',
    align: 'right',
    render(row) {
      const color = row.pnl >= 0 ? 'success' : 'error'
      const prefix = row.pnl >= 0 ? '+' : ''
      return h(NTag, { type: color, bordered: false }, {
        default: () => `${prefix}${row.pnl.toFixed(2)} (${prefix}${row.pnlPercentage.toFixed(2)}%)`
      })
    }
  },
  {
    title: '操作',
    key: 'actions',
    align: 'center',
    render(row) {
      return h(NSpace, { justify: 'center' }, {
        default: () => [
          h(NButton, { 
            size: 'small', 
            onClick: () => handleTransfer(row)
          }, { default: () => '划转' }),
          h(NButton, { 
            size: 'small', 
            type: 'warning',
            onClick: () => handleSell(row)
          }, { default: () => '卖出' })
        ]
      })
    }
  }
])

// 获取数据
const fetchData = async () => {
  try {
    loading.value = true
    // 实际项目中这里应该调用API获取数据
    // await api.getPositions()
    // 模拟API调用延迟
    await new Promise(resolve => setTimeout(resolve, 500))
    loading.value = false
  } catch (error) {
    loading.value = false
    message.error('获取持仓数据失败')
    console.error(error)
  }
}

// 刷新数据
const refreshData = () => {
  fetchData()
  message.success('数据已刷新')
}

// 划转操作
const handleTransfer = (row: Position) => {
  message.info(`划转 ${row.symbol} 功能待实现`)
}

// 卖出操作
const handleSell = (row: Position) => {
  message.info(`卖出 ${row.symbol} 功能待实现`)
}

// 初始化加载
onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.position-container {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.asset-card {
  margin-bottom: 8px;
}

.operation-bar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.position-list {
  flex: 1;
}
</style>