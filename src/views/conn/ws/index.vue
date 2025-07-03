<script setup lang="tsx">
import { ref, watch, computed } from 'vue';
import { NButton, NCard, NDataTable, NDivider, NInput, NPopconfirm, NSelect, NSpace, NTag } from 'naive-ui';
import {
  fetchCheckWebSocketStatus,
  fetchCloseWebSocket,
  fetchCreateWebSocket,
  fetchDisconnectWebSocket,
  fetchListMyConnections,
  fetchReconnectWebSocket,
  fetchSubscribe,
  fetchUnsubscribe
} from '@/service/api/exchanges/websocket';
import { useAppStore } from '@/store/modules/app';
import { useAuth } from '@/hooks/business/auth';
import { useTable } from '@/hooks/common/table';
import { $t } from '@/locales';
import ButtonIcon from '@/components/custom/button-icon.vue';

defineOptions({
  name: 'WebSocketConnectionList'
});

const appStore = useAppStore();
const { hasAuth, hasRole } = useAuth();

// 交易所选择
const selectedExchange = ref('okx');
const exchangeOptions = [
  { label: 'OKX', value: 'okx' },
  { label: 'Binance', value: 'binance' },
  { label: 'Huobi', value: 'huobi' }
];

// 频道类型选择
const selectedChannelType = ref('all');
const channelTypeOptions = [
  { label: '全部', value: 'all' },
  { label: '公共频道', value: 'public' },
  { label: '私有频道', value: 'private' },
  { label: '业务频道', value: 'business' }
];

// 订阅相关状态
const subscribeForm = ref({
  instId: '',
  interval: '1m'
});

const intervalOptions = [
  { label: '1分钟', value: '1m' },
  { label: '5分钟', value: '5m' },
  { label: '15分钟', value: '15m' },
  { label: '30分钟', value: '30m' },
  { label: '1小时', value: '1H' },
  { label: '4小时', value: '4H' },
  { label: '1天', value: '1D' }
];

const { columns, columnChecks, data, getData, loading } = useTable({
  apiFn: () => fetchListMyConnections(selectedExchange.value, selectedChannelType.value),
  apiParams: {},
  columns: () => [
    {
      key: 'index',
      title: $t('common.index'),
      align: 'center',
      width: 64
    },
    {
      key: 'operate',
      title: $t('common.operate'),
      align: 'center',
      width: 200,
      render: row => {
        const statusBtn = () => {
          const statusColor = row.status === 'CONNECTED' ? 'success' : 'error';
          return (
            <NTag type={statusColor} size="small">
              {row.status === 'CONNECTED' ? '已连接' : '已断开'}
            </NTag>
          );
        };

        const connectBtn = () => {
          // 公共频道只有管理员可以操作
          const canOperate = row.channelType !== 'public' || hasRole(['admin', 'superadmin']);
          
          if (!canOperate) {
            return (
              <NTag size="small" type="default">
                无权限
              </NTag>
            );
          }
          
          if (row.status === 'CONNECTED') {
            return (
              <NButton size="small" type="warning" onClick={() => handleDisconnect(row.userId, row.apiId)}>
                断开
              </NButton>
            );
          }
          return (
            <NButton size="small" type="primary" onClick={() => handleReconnect(row.userId, row.apiId)}>
              重连
            </NButton>
          );
        };

        return (
          <NSpace size="small">
            {statusBtn()}
            {connectBtn()}
          </NSpace>
        );
      }
    },
    {
      key: 'userId',
      title: '用户ID',
      align: 'center',
      minWidth: 100
    },
    {
      key: 'apiId',
      title: 'API ID',
      align: 'center',
      minWidth: 100
    },
    {
      key: 'exchangeCode',
      title: '交易所',
      align: 'center',
      minWidth: 100
    },
    {
      key: 'channelType',
      title: '频道类型',
      align: 'center',
      minWidth: 100,
      render: row => {
        const typeMap: Record<string, { label: string; color: string }> = {
          public: { label: '公共频道', color: 'info' },
          private: { label: '私有频道', color: 'success' },
          business: { label: '业务频道', color: 'warning' }
        };
        const typeInfo = typeMap[row.channelType] || { label: row.channelType, color: 'default' };
        return (
          <NTag type={typeInfo.color} size="small">
            {typeInfo.label}
          </NTag>
        );
      }
    },
    {
      key: 'connectTime',
      title: '连接时间',
      align: 'center',
      minWidth: 160
    },
    {
      key: 'lastActiveTime',
      title: '最后活跃时间',
      align: 'center',
      minWidth: 160
    },
    {
      key: 'subscribedChannels',
      title: '订阅频道',
      align: 'center',
      minWidth: 200,
      render: row => {
        if (!row.subscribedChannels || row.subscribedChannels.length === 0) {
          return '无';
        }
        return (
          <NSpace size="small">
            {row.subscribedChannels.map((channel, index) => (
              <NTag key={index} size="small">
                {channel}
              </NTag>
            ))}
          </NSpace>
        );
      }
    }
  ]
});

// WebSocket连接管理方法
async function handleDisconnect(userId: number, apiId: number) {
  const { error } = await fetchDisconnectWebSocket(selectedExchange.value, userId, apiId);
  if (!error) {
    window.$message?.success('断开连接成功');
    getData();
  }
}

async function handleReconnect(userId: number, apiId: number) {
  const { error } = await fetchReconnectWebSocket(selectedExchange.value, userId, apiId);
  if (!error) {
    window.$message?.success('重新连接成功');
    getData();
  }
}

// 通用订阅管理方法
async function handleSubscribe(apiId: number, channel: string, requiresInstId = false) {
  if (requiresInstId && !subscribeForm.value.instId) {
    window.$message?.warning('请输入交易对');
    return;
  }

  const options: any = { channel };
  if (requiresInstId) {
    options.instId = subscribeForm.value.instId;
  }
  if (channel === 'kline') {
    options.interval = subscribeForm.value.interval;
  }

  const { error } = await fetchSubscribe(selectedExchange.value, apiId, options);
  if (!error) {
    const channelNames: Record<string, string> = {
      kline: 'K线',
      positions: '持仓信息',
      balance: '账户余额',
      orders: '订单信息',
      tickers: '行情信息'
    };
    window.$message?.success(`订阅${channelNames[channel] || channel}成功`);
    getData();
  }
}

async function handleUnsubscribe(apiId: number, channel: string, requiresInstId = false) {
  if (requiresInstId && !subscribeForm.value.instId) {
    window.$message?.warning('请输入交易对');
    return;
  }

  const options: any = { channel };
  if (requiresInstId) {
    options.instId = subscribeForm.value.instId;
  }
  if (channel === 'kline') {
    options.interval = subscribeForm.value.interval;
  }

  const { error } = await fetchUnsubscribe(selectedExchange.value, apiId, options);
  if (!error) {
    const channelNames: Record<string, string> = {
      kline: 'K线',
      positions: '持仓信息',
      balance: '账户余额',
      orders: '订单信息',
      tickers: '行情信息'
    };
    window.$message?.success(`取消订阅${channelNames[channel] || channel}成功`);
    getData();
  }
}

// 刷新数据
function handleRefresh() {
  getData();
}

// 监听交易所和频道类型变化
watch([selectedExchange, selectedChannelType], () => {
  getData();
});

// 根据频道类型筛选数据
const filteredData = computed(() => {
  if (selectedChannelType.value === 'all') {
    return data.value;
  }
  return data.value.filter(item => item.channelType === selectedChannelType.value);
});

// 检查是否有权限操作
function hasOperationPermission(channelType: string) {
  // 公共频道只有管理员可以操作
  return channelType !== 'public' || hasRole(['admin', 'superadmin']);
}
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <!-- 控制面板 -->
    <NCard title="WebSocket连接管理" :bordered="false" size="small">
      <NSpace vertical>
        <!-- 交易所和频道类型选择 -->
        <NSpace align="center">
          <span>交易所：</span>
          <NSelect v-model:value="selectedExchange" :options="exchangeOptions" style="width: 120px" />
          <span>频道类型：</span>
          <NSelect v-model:value="selectedChannelType" :options="channelTypeOptions" style="width: 120px" />
          <NButton type="primary" @click="handleRefresh">刷新连接列表</NButton>
        </NSpace>

        <!-- 订阅控制 -->
        <NDivider>订阅管理</NDivider>
        <NSpace align="center">
          <span>交易对：</span>
          <NInput v-model:value="subscribeForm.instId" placeholder="如：BTC-USDT" style="width: 150px" />
          <span>时间间隔：</span>
          <NSelect v-model:value="subscribeForm.interval" :options="intervalOptions" style="width: 100px" />
        </NSpace>
      </NSpace>
    </NCard>

    <!-- 连接列表 -->
    <NCard title="WebSocket连接列表" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <NSpace>
          <NButton @click="handleRefresh">刷新</NButton>
        </NSpace>
      </template>

      <NDataTable
        :columns="columns"
        :data="filteredData"
        :loading="loading"
        :scroll-x="1000"
        size="small"
        :flex-height="!appStore.isMobile"
        class="sm:h-full"
      />

      <!-- 订阅操作面板 -->
      <template v-if="filteredData.length > 0">
        <NDivider>快速订阅操作</NDivider>
        <NSpace>
          <span>选择连接进行订阅操作：</span>
        </NSpace>
        <div class="mt-4">
          <NSpace
            v-for="connection in filteredData"
            :key="`${connection.userId}-${connection.apiId}`"
            vertical
            class="mb-4 border border-gray-200 rounded p-4"
          >
            <div class="font-medium">
              用户ID: {{ connection.userId }} | API ID: {{ connection.apiId }} | 
              状态: {{ connection.status }} | 
              频道类型: <NTag size="small" :type="connection.channelType === 'public' ? 'info' : connection.channelType === 'private' ? 'success' : 'warning'">
                {{ connection.channelType === 'public' ? '公共频道' : connection.channelType === 'private' ? '私有频道' : '业务频道' }}
              </NTag>
            </div>
            
            <!-- 只有有权限的用户才能操作 -->
            <template v-if="hasOperationPermission(connection.channelType)">
              <NSpace>
                <NButton
                  size="small"
                  type="primary"
                  :disabled="connection.status !== 'CONNECTED'"
                  @click="handleSubscribe(connection.apiId, 'kline', true)"
                >
                  订阅K线
                </NButton>
                <NButton
                  size="small"
                  type="warning"
                  :disabled="connection.status !== 'CONNECTED'"
                  @click="handleUnsubscribe(connection.apiId, 'kline', true)"
                >
                  取消K线
                </NButton>
                
                <!-- 私有频道和业务频道特有的订阅选项 -->
                <template v-if="connection.channelType !== 'public'">
                  <NButton
                    size="small"
                    type="info"
                    :disabled="connection.status !== 'CONNECTED'"
                    @click="handleSubscribe(connection.apiId, 'positions')"
                  >
                    订阅持仓
                  </NButton>
                  <NButton
                    size="small"
                    type="info"
                    :disabled="connection.status !== 'CONNECTED'"
                    @click="handleSubscribe(connection.apiId, 'balance')"
                  >
                    订阅余额
                  </NButton>
                  <NButton
                    size="small"
                    type="info"
                    :disabled="connection.status !== 'CONNECTED'"
                    @click="handleSubscribe(connection.apiId, 'orders')"
                  >
                    订阅订单
                  </NButton>
                </template>
                
                <!-- 所有频道都可以订阅行情 -->
                <NButton
                  size="small"
                  type="info"
                  :disabled="connection.status !== 'CONNECTED'"
                  @click="handleSubscribe(connection.apiId, 'tickers', true)"
                >
                  订阅行情
                </NButton>
              </NSpace>
            </template>
            <template v-else>
              <NTag type="error" size="small">无操作权限</NTag>
            </template>
          </NSpace>
        </div>
      </template>
    </NCard>
  </div>
</template>

<style scoped></style>
