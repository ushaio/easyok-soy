<script setup lang="ts">
import { ref } from 'vue';
import { NCard, NButton, NSpace, NTag, NInput, NSelect, NDataTable } from 'naive-ui';

// 模拟数据
const mockConnections = ref([
  {
    userId: 1001,
    apiId: 2001,
    exchangeCode: 'okx',
    status: 'CONNECTED',
    connectTime: '2024-01-15 10:30:00',
    lastActiveTime: '2024-01-15 11:45:00',
    subscribedChannels: ['kline', 'tickers', 'positions']
  },
  {
    userId: 1002,
    apiId: 2002,
    exchangeCode: 'okx',
    status: 'DISCONNECTED',
    connectTime: '2024-01-15 09:15:00',
    lastActiveTime: '2024-01-15 10:20:00',
    subscribedChannels: []
  }
]);

const selectedExchange = ref('okx');
const subscribeForm = ref({
  instId: 'BTC-USDT',
  interval: '1m'
});

const exchangeOptions = [
  { label: 'OKX', value: 'okx' }
];

const intervalOptions = [
  { label: '1分钟', value: '1m' },
  { label: '5分钟', value: '5m' },
  { label: '15分钟', value: '15m' },
  { label: '30分钟', value: '30m' },
  { label: '1小时', value: '1H' },
  { label: '4小时', value: '4H' },
  { label: '1天', value: '1D' }
];

const columns = [
  {
    key: 'userId',
    title: '用户ID',
    align: 'center' as const,
    width: 100
  },
  {
    key: 'apiId',
    title: 'API ID',
    align: 'center' as const,
    width: 100
  },
  {
    key: 'exchangeCode',
    title: '交易所',
    align: 'center' as const,
    width: 100
  },
  {
    key: 'status',
    title: '状态',
    align: 'center' as const,
    width: 100,
    render: (row: any) => {
      const type = row.status === 'CONNECTED' ? 'success' : 'error';
      const text = row.status === 'CONNECTED' ? '已连接' : '已断开';
      return <NTag type={type} size="small">{text}</NTag>;
    }
  },
  {
    key: 'connectTime',
    title: '连接时间',
    align: 'center' as const,
    width: 160
  },
  {
    key: 'lastActiveTime',
    title: '最后活跃时间',
    align: 'center' as const,
    width: 160
  },
  {
    key: 'subscribedChannels',
    title: '订阅频道',
    align: 'center' as const,
    width: 200,
    render: (row: any) => {
      if (!row.subscribedChannels || row.subscribedChannels.length === 0) {
        return '无';
      }
      return (
        <NSpace size="small">
          {row.subscribedChannels.map((channel: string, index: number) => (
            <NTag key={index} size="small">{channel}</NTag>
          ))}
        </NSpace>
      );
    }
  },
  {
    key: 'operate',
    title: '操作',
    align: 'center' as const,
    width: 200,
    render: (row: any) => {
      return (
        <NSpace size="small">
          {row.status === 'CONNECTED' ? (
            <NButton size="small" type="warning" onClick={() => handleDisconnect(row.userId, row.apiId)}>
              断开
            </NButton>
          ) : (
            <NButton size="small" type="primary" onClick={() => handleReconnect(row.userId, row.apiId)}>
              重连
            </NButton>
          )}
        </NSpace>
      );
    }
  }
];

// 模拟方法
function handleDisconnect(userId: number, apiId: number) {
  console.log('断开连接:', userId, apiId);
  const connection = mockConnections.value.find(c => c.userId === userId && c.apiId === apiId);
  if (connection) {
    connection.status = 'DISCONNECTED';
    connection.subscribedChannels = [];
  }
  window.$message?.success('断开连接成功');
}

function handleReconnect(userId: number, apiId: number) {
  console.log('重新连接:', userId, apiId);
  const connection = mockConnections.value.find(c => c.userId === userId && c.apiId === apiId);
  if (connection) {
    connection.status = 'CONNECTED';
    connection.connectTime = new Date().toLocaleString();
    connection.lastActiveTime = new Date().toLocaleString();
  }
  window.$message?.success('重新连接成功');
}

function handleSubscribeKline(apiId: number) {
  console.log('订阅K线:', apiId, subscribeForm.value);
  window.$message?.success('订阅K线成功');
}

function handleUnsubscribeKline(apiId: number) {
  console.log('取消订阅K线:', apiId, subscribeForm.value);
  window.$message?.success('取消订阅K线成功');
}

function handleSubscribePositions(apiId: number) {
  console.log('订阅持仓:', apiId);
  window.$message?.success('订阅持仓信息成功');
}

function handleSubscribeBalance(apiId: number) {
  console.log('订阅余额:', apiId);
  window.$message?.success('订阅账户余额成功');
}

function handleSubscribeOrders(apiId: number) {
  console.log('订阅订单:', apiId);
  window.$message?.success('订阅订单信息成功');
}

function handleSubscribeTickers(apiId: number) {
  console.log('订阅行情:', apiId, subscribeForm.value.instId);
  window.$message?.success('订阅行情信息成功');
}

function handleRefresh() {
  console.log('刷新数据');
  window.$message?.info('刷新完成');
}
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <!-- 控制面板 -->
    <NCard title="WebSocket连接管理 (演示版)" :bordered="false" size="small">
      <NSpace vertical>
        <!-- 交易所选择 -->
        <NSpace align="center">
          <span>交易所：</span>
          <NSelect
            v-model:value="selectedExchange"
            :options="exchangeOptions"
            style="width: 120px"
          />
          <NButton type="primary" @click="handleRefresh">
            刷新连接列表
          </NButton>
        </NSpace>
        
        <!-- 订阅控制 -->
        <div class="border-t pt-4">
          <div class="mb-2 font-medium">订阅管理</div>
          <NSpace align="center">
            <span>交易对：</span>
            <NInput
              v-model:value="subscribeForm.instId"
              placeholder="如：BTC-USDT"
              style="width: 150px"
            />
            <span>时间间隔：</span>
            <NSelect
              v-model:value="subscribeForm.interval"
              :options="intervalOptions"
              style="width: 100px"
            />
          </NSpace>
        </div>
      </NSpace>
    </NCard>

    <!-- 连接列表 -->
    <NCard title="WebSocket连接列表" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <NSpace>
          <NButton @click="handleRefresh">
            刷新
          </NButton>
        </NSpace>
      </template>
      
      <NDataTable
        :columns="columns"
        :data="mockConnections"
        :scroll-x="1000"
        size="small"
        class="sm:h-full"
      />
      
      <!-- 订阅操作面板 -->
      <template v-if="mockConnections.length > 0">
        <div class="border-t pt-4 mt-4">
          <div class="mb-2 font-medium">快速订阅操作</div>
          <div class="space-y-4">
            <div v-for="connection in mockConnections" :key="`${connection.userId}-${connection.apiId}`" class="p-4 border border-gray-200 rounded">
              <div class="mb-2 font-medium">
                用户ID: {{ connection.userId }} | API ID: {{ connection.apiId }} | 状态: 
                <NTag :type="connection.status === 'CONNECTED' ? 'success' : 'error'" size="small">
                  {{ connection.status === 'CONNECTED' ? '已连接' : '已断开' }}
                </NTag>
              </div>
              <NSpace>
                <NButton
                  size="small"
                  type="primary"
                  :disabled="connection.status !== 'CONNECTED'"
                  @click="handleSubscribeKline(connection.apiId)"
                >
                  订阅K线
                </NButton>
                <NButton
                  size="small"
                  type="warning"
                  :disabled="connection.status !== 'CONNECTED'"
                  @click="handleUnsubscribeKline(connection.apiId)"
                >
                  取消K线
                </NButton>
                <NButton
                  size="small"
                  type="info"
                  :disabled="connection.status !== 'CONNECTED'"
                  @click="handleSubscribePositions(connection.apiId)"
                >
                  订阅持仓
                </NButton>
                <NButton
                  size="small"
                  type="info"
                  :disabled="connection.status !== 'CONNECTED'"
                  @click="handleSubscribeBalance(connection.apiId)"
                >
                  订阅余额
                </NButton>
                <NButton
                  size="small"
                  type="info"
                  :disabled="connection.status !== 'CONNECTED'"
                  @click="handleSubscribeOrders(connection.apiId)"
                >
                  订阅订单
                </NButton>
                <NButton
                  size="small"
                  type="info"
                  :disabled="connection.status !== 'CONNECTED'"
                  @click="handleSubscribeTickers(connection.apiId)"
                >
                  订阅行情
                </NButton>
              </NSpace>
            </div>
          </div>
        </div>
      </template>
    </NCard>
  </div>
</template>

<style scoped>
.card-wrapper {
  @apply flex-1;
}
</style>