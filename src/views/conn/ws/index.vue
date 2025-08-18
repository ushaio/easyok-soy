<script setup lang="tsx">
import { computed, h, onMounted, ref, watch } from 'vue';
import {
  NButton,
  NCard,
  NDataTable,
  NDescriptions,
  NDescriptionsItem,
  NDivider,
  NGrid,
  NGridItem,
  NModal,
  NSpace,
  NSpin,
  NStatistic,
  NTabPane,
  NTabs,
  NTag
} from 'naive-ui';
import { useBoolean, useLoading } from '@sa/hooks';
import { fetchGetWsChannelList, fetchGetWsList } from '@/service/api/conn/ws/connWsChannel';
import { useTable } from '@/hooks/common/table';
import { $t } from '@/locales';
import { request } from '@/service/request';
import {
  fetchWsConnectionStatus,
  createWsConnection,
  closeWsConnection,
  fetchOnlineUsers,
  fetchUserSubscriptions,
  subscribeChannel,
  unsubscribeChannel,
  reconnectUserWebSocket,
  disconnectUserWebSocket,
  resubscribeForUser as apiResubscribeForUser,
  manualResubscribe as apiManualResubscribe
} from '@/service/api/conn/ws/connWsManage';
import ButtonIcon from '@/components/custom/button-icon.vue';
import SvgIcon from '@/components/custom/svg-icon.vue';
import WsChannelSearch from './modules/wsChannelSearch.vue';

defineOptions({
  name: 'WebSocketConnectionList'
});

// 交易所选择
const selectedExchange = ref('okx');
const exchangeOptions = [
  { label: '欧易', value: 'okx' },
  { label: '币安', value: 'binance' },
  { label: '火币', value: 'huobi' }
];

// WebSocket连接状态
const wsConnectionStatus = ref('未连接');
const wsConnectionLoading = ref(false);

// 频道类型选择
const selectedChannelType = ref('all');
const channelTypeOptions = [
  { label: '全部', value: 'all' },
  { label: '公共频道', value: 'public' },
  { label: '私有频道', value: 'private' },
  { label: '业务频道', value: 'business' }
];

// 详情模态框状态
const showDetailModal = ref(false);
const currentChannel = ref<any | null>(null);

// 订阅列表数据
const subscriptionData = ref<any[]>([]);
const selectedSubscriptionId = ref<number | null>(null);
const activeSubscriptionTab = ref('all');
const lastHeartbeat = ref(getCurrentTime());

// 统计数据
const totalConnections = ref(0);
const activeConnections = ref(0);
const totalSubscriptions = ref(0);
const activeSubscriptions = ref(0);
const onlineUsers = ref(0);

// 频道订阅状态
const channelSubscriptions = ref<Record<string, boolean>>({});

// 使用通用表格钩子
const {
  columns,
  columnChecks,
  data,
  getData,
  getDataByPage,
  loading,
  mobilePagination,
  searchParams,
  resetSearchParams
} = useTable({
  apiFn: fetchGetWsList,
  apiParams: {
    exchangeCode: selectedExchange.value
  },
  columns: () => [
    {
      type: 'selection',
      align: 'center',
      width: 48
    },
    {
      key: 'index',
      title: $t('common.index'),
      align: 'center',
      width: 64
    },
    {
      key: 'exchangeCode',
      title: '交易所',
      align: 'center',
      minWidth: 100
    },
    {
      key: 'wsType',
      title: '频道类型',
      align: 'center',
      minWidth: 100,
      render: (row: any) => {
        const typeMap: Record<string, { label: string; color: string }> = {
          public: { label: '公共频道', color: 'info' },
          private: { label: '私有频道', color: 'success' },
          business: { label: '业务频道', color: 'warning' }
        };
        const typeInfo = typeMap[row.wsType] || { label: row.wsType, color: 'default' as const };

        return h(
          NTag,
          {
            type: typeInfo.color as 'default' | 'success' | 'error' | 'warning' | 'primary' | 'info',
            size: 'small'
          },
          { default: () => typeInfo.label }
        );
      }
    },
    {
      key: 'statusFlag',
      title: '连接状态',
      align: 'center',
      minWidth: 100,
      render: (row: any) => {
        const status = row.statusFlag === '1' ? 'active' : 'inactive';
        const statusMap: Record<string, { label: string; color: string }> = {
          active: { label: '已连接', color: 'success' },
          inactive: { label: '已断开', color: 'error' }
        };
        const statusInfo = statusMap[status] || { label: status, color: 'default' as const };

        return h(
          NTag,
          {
            type: statusInfo.color as 'default' | 'success' | 'error' | 'warning' | 'primary' | 'info',
            size: 'small'
          },
          { default: () => statusInfo.label }
        );
      }
    },
    {
      key: 'createTime',
      title: '连接时间',
      align: 'center',
      minWidth: 150,
      render: (row: any) => {
        return row.createTime || '-';
      }
    },
    {
      key: 'updateTime',
      title: '最后心跳',
      align: 'center',
      minWidth: 150,
      render: (row: any) => {
        return row.updateTime || '-';
      }
    },
    {
      key: 'remark',
      title: '备注',
      align: 'center',
      minWidth: 150,
      render: (row: any) => {
        return row.remark || '-';
      }
    },
    {
      key: 'operate',
      title: $t('common.operate'),
      align: 'center',
      fixed: 'right',
      width: 150,
      render: (row: any) => {
        const viewBtn = () => {
          return (
            <ButtonIcon
              text
              type="primary"
              icon="material-symbols:visibility-outline-rounded"
              tooltipContent="查看详情"
              onClick={() => handleViewDetail(row)}
            />
          );
        };

        const toggleBtn = () => {
          if (row.wsType === 'public') return null;

          const status = row.statusFlag === '1' ? 'active' : 'inactive';
          return (
            <ButtonIcon
              text
              type={status === 'active' ? 'error' : 'warning'}
              icon={status === 'active' ? 'material-symbols:close-rounded' : 'material-symbols:play-arrow-rounded'}
              tooltipContent={status === 'active' ? '断开连接' : '重新连接'}
              onClick={() => handleToggleConnection(row)}
            />
          );
        };

        const buttons = [viewBtn()];
        const toggleButton = toggleBtn();
        if (toggleButton) buttons.push(toggleButton);

        return (
          <div class="flex-center gap-8px">
            {buttons.map((btn, index) => (
              <>
                {index !== 0 && <NDivider vertical />}
                {btn}
              </>
            ))}
          </div>
        );
      }
    }
  ],
  onDataSuccess: (result: any) => {
    if (result && Array.isArray(result.rows)) {
      // 更新统计数据
      totalConnections.value = result.rows.length;
      activeConnections.value = result.rows.filter((conn: any) => conn.statusFlag === '1').length;

      // 更新心跳时间
      lastHeartbeat.value = getCurrentTime();

      // 获取频道订阅状态
      getChannelSubscriptions();
    }
    return result?.rows || [];
  }
});

// 订阅表格列定义
const subscriptionColumns = [
  {
    key: 'type',
    title: '类型',
    align: 'center' as const,
    minWidth: 100
  },
  {
    key: 'exchange',
    title: '交易所',
    align: 'center' as const,
    minWidth: 100
  },
  {
    key: 'channel',
    title: '频道',
    align: 'center' as const,
    minWidth: 100,
    render: (row: any) => {
      const typeMap: Record<string, { color: string }> = {
        公共频道: { color: 'info' },
        私有频道: { color: 'success' },
        业务频道: { color: 'warning' }
      };
      const typeInfo = typeMap[row.channel] || { color: 'default' as const };

      return h(
        NTag,
        {
          type: typeInfo.color as 'default' | 'success' | 'error' | 'warning' | 'primary' | 'info',
          size: 'small'
        },
        { default: () => row.channel }
      );
    }
  },
  {
    key: 'status',
    title: '状态',
    align: 'center' as const,
    minWidth: 100,
    render: (row: any) => {
      const statusMap: Record<string, { label: string; color: string }> = {
        subscribed: { label: '已订阅', color: 'success' },
        failed: { label: '订阅失败', color: 'error' },
        connecting: { label: '订阅中', color: 'warning' }
      };
      const statusInfo = statusMap[row.status] || { label: row.status, color: 'default' as const };

      return h(
        NTag,
        {
          type: statusInfo.color as 'default' | 'success' | 'error' | 'warning' | 'primary' | 'info',
          size: 'small'
        },
        { default: () => statusInfo.label }
      );
    }
  },
  {
    key: 'updateTime',
    title: '更新时间',
    align: 'center' as const,
    minWidth: 150
  },
  {
    key: 'remark',
    title: '备注',
    align: 'center' as const,
    minWidth: 150,
    render: (row: any) => {
      return row.details?.remark || '-';
    }
  },
  {
    key: 'operate',
    title: $t('common.operate'),
    align: 'center' as const,
    fixed: 'right',
    width: 150,
    render: (row: any) => {
      const viewBtn = () => {
        return (
          <ButtonIcon
            text
            type="primary"
            icon="material-symbols:visibility-outline-rounded"
            tooltipContent="查看详情"
            onClick={() => handleViewSubscription(row)}
          />
        );
      };

      const toggleBtn = () => {
        if (row.channel === '公共频道') return null;

        return (
          <ButtonIcon
            text
            type={row.status === 'subscribed' ? 'error' : 'warning'}
            icon={
              row.status === 'subscribed'
                ? 'material-symbols:remove-circle-outline-rounded'
                : 'material-symbols:add-circle-outline-rounded'
            }
            tooltipContent={row.status === 'subscribed' ? '取消订阅' : '重新订阅'}
            onClick={() => handleToggleSubscription(row)}
          />
        );
      };

      const buttons = [viewBtn()];
      const toggleButton = toggleBtn();
      if (toggleButton) buttons.push(toggleButton);

      return (
        <div class="flex-center gap-8px">
          {buttons.map((btn, index) => (
            <>
              {index !== 0 && <NDivider vertical />}
              {btn}
            </>
          ))}
        </div>
      );
    }
  }
];

// 过滤后的订阅数据
const filteredSubscriptions = computed(() => {
  if (activeSubscriptionTab.value === 'all') {
    return subscriptionData.value;
  }
  return subscriptionData.value.filter(sub => {
    if (activeSubscriptionTab.value === 'public') return sub.channel === '公共频道';
    if (activeSubscriptionTab.value === 'private') return sub.channel === '私有频道';
    if (activeSubscriptionTab.value === 'business') return sub.channel === '业务频道';
    return true;
  });
});

// 获取用户频道订阅状态
async function getChannelSubscriptions() {
  try {
    const { data: result } = await fetchGetWsChannelList({
      exchangeCode: selectedExchange.value
    });

    if (result && Array.isArray(result.rows)) {
      // 将订阅信息转换为Map以便快速查找
      const subscriptionsMap: Record<string, boolean> = {};
      result.rows.forEach(item => {
        if (item.channelName) {
          subscriptionsMap[item.channelName] = item.statusFlag === '1';
        }
      });
      channelSubscriptions.value = subscriptionsMap;

      // 更新统计数据
      totalSubscriptions.value = result.rows.length;
      activeSubscriptions.value = result.rows.filter(item => item.statusFlag === '1').length;

      // 将API返回的订阅频道数据转换为订阅列表格式
      const subscriptions = result.rows.map((channel, index) => {
        // 根据频道类型确定展示信息
        const channelType = channel.wsType || 'public';
        let channelTypeText = '公共频道';
        if (channelType === 'private') {
          channelTypeText = '私有频道';
        } else if (channelType === 'business') {
          channelTypeText = '业务频道';
        }

        // 构造订阅项
        return {
          id: channel.rowId,
          type: channel.channelName || `频道${index + 1}`,
          exchange: selectedExchange.value.toUpperCase(),
          channel: channelTypeText,
          status: channel.statusFlag === '1' ? 'subscribed' : 'failed',
          updateTime: channel.updateTime || getCurrentTime(),
          details: {
            wsType: channelType,
            channelName: channel.channelName || '',
            statusFlag: channel.statusFlag === '1' ? '启用' : '禁用',
            mockFlag: channel.mockFlag === '1' ? '是' : '否',
            modifyFlag: channel.modifyFlag === '1' ? '是' : '否',
            remark: channel.remark || ''
          }
        };
      });

      subscriptionData.value = subscriptions;
    } else {
      channelSubscriptions.value = {};
      totalSubscriptions.value = 0;
      activeSubscriptions.value = 0;
      subscriptionData.value = [];
    }
  } catch (err) {
    console.error('获取频道订阅状态失败:', err);
    channelSubscriptions.value = {};
    totalSubscriptions.value = 0;
    activeSubscriptions.value = 0;
    subscriptionData.value = [];
  }
}

// 获取WebSocket连接状态
async function getConnectionStatus() {
  wsConnectionLoading.value = true;
  try {
    const { data } = await fetchWsConnectionStatus(selectedExchange.value);
    
    if (data) {
      wsConnectionStatus.value = data;
    } else {
      wsConnectionStatus.value = '未连接';
    }
  } catch (err) {
    console.error('获取WebSocket连接状态失败:', err);
    wsConnectionStatus.value = '连接错误';
  } finally {
    wsConnectionLoading.value = false;
  }
}

// 获取在线用户数
async function getOnlineUsers() {
  try {
    const { data } = await fetchOnlineUsers();
    
    if (data) {
      onlineUsers.value = data.size;
    } else {
      onlineUsers.value = 0;
    }
  } catch (err) {
    console.error('获取在线用户数失败:', err);
    onlineUsers.value = 0;
  }
}

// 获取用户订阅列表
async function getUserSubscriptions() {
  try {
    const { data } = await fetchUserSubscriptions(selectedExchange.value);
    
    if (data && Array.isArray(data)) {
      // 处理订阅数据
      const formattedSubscriptions = data.map((sub, index) => {
        const channelType = sub.wsType || 'public';
        let channelTypeText = '公共频道';
        if (channelType === 'private') {
          channelTypeText = '私有频道';
        } else if (channelType === 'business') {
          channelTypeText = '业务频道';
        }
        
        return {
          id: index,
          type: sub.channel || `频道${index + 1}`,
          exchange: selectedExchange.value.toUpperCase(),
          channel: channelTypeText,
          status: 'subscribed',
          updateTime: sub.updateTime || getCurrentTime(),
          details: {
            wsType: channelType,
            channelName: sub.channel || '',
            instId: sub.instId || '',
            interval: sub.interval || '',
            remark: ''
          }
        };
      });
      
      // 合并到现有订阅数据中
      const existingIds = new Set(subscriptionData.value.map(item => item.type));
      const newSubscriptions = formattedSubscriptions.filter(item => !existingIds.has(item.type));
      
      if (newSubscriptions.length > 0) {
        subscriptionData.value = [...subscriptionData.value, ...newSubscriptions];
      }
    }
  } catch (err) {
    console.error('获取用户订阅列表失败:', err);
  }
}

// 频道详情查看
function handleViewDetail(channel: any) {
  currentChannel.value = channel;
  showDetailModal.value = true;
}

// 创建WebSocket连接
async function createWebSocketConnection() {
  wsConnectionLoading.value = true;
  try {
    const { data } = await createWsConnection(selectedExchange.value);
    
    if (data) {
      window.$message?.success(`已成功创建 ${selectedExchange.value.toUpperCase()} WebSocket连接`);
      await getConnectionStatus();
      await getData();
    } else {
      window.$message?.error(`创建连接失败`);
    }
  } catch (err: any) {
    window.$message?.error(`创建连接失败: ${err.message || '未知错误'}`);
    console.error('创建WebSocket连接失败:', err);
  } finally {
    wsConnectionLoading.value = false;
  }
}

// 关闭WebSocket连接
async function closeWebSocketConnection() {
  wsConnectionLoading.value = true;
  try {
    const { data } = await closeWsConnection(selectedExchange.value);
    
    if (data) {
      window.$message?.success(`已成功关闭 ${selectedExchange.value.toUpperCase()} WebSocket连接`);
      await getConnectionStatus();
      await getData();
    } else {
      window.$message?.error(`关闭连接失败`);
    }
  } catch (err: any) {
    window.$message?.error(`关闭连接失败: ${err.message || '未知错误'}`);
    console.error('关闭WebSocket连接失败:', err);
  } finally {
    wsConnectionLoading.value = false;
  }
}

// 查看订阅详情
function handleViewSubscription(subscription: any) {
  selectedSubscriptionId.value = subscription.id;
}

// 切换连接状态
async function handleToggleConnection(channel: any) {
  try {
    if (channel.statusFlag === '1') {
      // 断开连接
      const { data } = await disconnectUserWebSocket(
        selectedExchange.value, 
        channel.userId || '0', 
        channel.apiId || '0'
      );
      
      if (data) {
        channel.statusFlag = '0';
        window.$message?.success(`已断开 ${getChannelTypeText(channel.wsType)} 连接`);
      } else {
        window.$message?.error(`断开连接失败`);
      }
    } else {
      // 重新连接
      const { data } = await reconnectUserWebSocket(
        selectedExchange.value, 
        channel.userId || '0', 
        channel.apiId || '0'
      );
      
      if (data) {
        channel.statusFlag = '1';
        channel.updateTime = getCurrentTime();
        window.$message?.success(`已重新连接 ${getChannelTypeText(channel.wsType)}`);
      } else {
        window.$message?.error(`重新连接失败`);
      }
    }

    // 更新统计数据
    activeConnections.value = data.value.filter((conn: any) => conn.statusFlag === '1').length;
    await getConnectionStatus();
  } catch (err) {
    window.$message?.error('操作失败，请稍后再试');
    console.error('切换连接状态失败:', err);
  }
}

// 切换订阅状态
async function handleToggleSubscription(subscription: any) {
  try {
    const channelName = subscription.details.channelName;
    const instId = subscription.details.instId || '';
    const interval = subscription.details.interval || '';
    
    if (subscription.status === 'subscribed') {
      // 取消订阅
      const { data } = await unsubscribeChannel(selectedExchange.value, {
        channel: channelName,
        instId,
        interval
      });
      
      if (data) {
        subscription.status = 'failed';
        subscription.updateTime = getCurrentTime();
        window.$message?.success(`已取消订阅 ${subscription.type}`);
      } else {
        window.$message?.error(`取消订阅失败`);
      }
    } else {
      // 重新订阅
      const { data } = await subscribeChannel(selectedExchange.value, {
        channel: channelName,
        instId,
        interval
      });
      
      if (data) {
        subscription.status = 'subscribed';
        subscription.updateTime = getCurrentTime();
        window.$message?.success(`已重新订阅 ${subscription.type}`);
      } else {
        window.$message?.error(`重新订阅失败`);
      }
    }

    // 更新统计数据
    activeSubscriptions.value = subscriptionData.value.filter(s => s.status === 'subscribed').length;
  } catch (err) {
    window.$message?.error('操作失败，请稍后再试');
    console.error('切换订阅状态失败:', err);
  }
}

// 发送WebSocket消息
async function sendMessage(message: string) {
  try {
    const { data } = await sendWebSocketMessage(message);
    
    if (data !== undefined) {
      window.$message?.success('消息发送成功');
      return true;
    } else {
      window.$message?.error(`消息发送失败`);
      return false;
    }
  } catch (err: any) {
    window.$message?.error(`消息发送失败: ${err.message || '未知错误'}`);
    console.error('发送WebSocket消息失败:', err);
    return false;
  }
}

// 手动触发重新订阅
async function manualResubscribe() {
  try {
    const { data } = await apiManualResubscribe();
    
    if (data !== undefined) {
      window.$message?.success('已触发手动重新订阅任务');
      await getChannelSubscriptions();
      await getUserSubscriptions();
    } else {
      window.$message?.error(`触发重新订阅失败`);
    }
  } catch (err: any) {
    window.$message?.error(`触发重新订阅失败: ${err.message || '未知错误'}`);
    console.error('手动触发重新订阅失败:', err);
  }
}

// 为当前用户指定交易所重新订阅
async function resubscribeForUser() {
  try {
    const { data } = await apiResubscribeForUser(selectedExchange.value);
    
    if (data !== undefined) {
      window.$message?.success(`已触发${selectedExchange.value.toUpperCase()}交易所重新订阅任务`);
      await getChannelSubscriptions();
      await getUserSubscriptions();
    } else {
      window.$message?.error(`触发重新订阅失败`);
    }
  } catch (err: any) {
    window.$message?.error(`触发重新订阅失败: ${err.message || '未知错误'}`);
    console.error('为当前用户指定交易所重新订阅失败:', err);
  }
}

// 关闭详情模态框
function handleCloseDetail() {
  showDetailModal.value = false;
  setTimeout(() => {
    currentChannel.value = null;
  }, 300);
}

// 获取当前时间
function getCurrentTime() {
  const now = new Date();
  const year = now.getFullYear();
  const month = padZero(now.getMonth() + 1);
  const date = padZero(now.getDate());
  const hours = padZero(now.getHours());
  const minutes = padZero(now.getMinutes());
  const seconds = padZero(now.getSeconds());

  return `${year}-${month}-${date} ${hours}:${minutes}:${seconds}`;
}

// 补零函数
function padZero(num: number): string {
  return num < 10 ? `0${num}` : `${num}`;
}

// 获取频道类型文本
function getChannelTypeText(channelType: string) {
  switch (channelType) {
    case 'private':
      return '私有频道';
    case 'business':
      return '业务频道';
    case 'public':
      return '公共频道';
    default:
      return channelType;
  }
}

// 格式化字段名
function formatKey(key: string) {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, str => str.toUpperCase())
    .replace(/Id$/, 'ID');
}

// 监听交易所变化
watch(selectedExchange, async () => {
  await getData();
  await getConnectionStatus();
  await getUserSubscriptions();
});

// 初始化
onMounted(async () => {
  await getData();
  await getConnectionStatus();
  await getOnlineUsers();
  await getUserSubscriptions();
  
  // 定时刷新状态
  // setInterval(async () => {
  //   await getConnectionStatus();
  //   await getOnlineUsers();
  // }, 30000); // 每30秒刷新一次
});
</script>

<template>
  <div class="h-full flex-col-stretch gap-12px overflow-hidden lt-sm:overflow-auto">
    <!-- 统计卡片 -->
    <NGrid :cols="5" :x-gap="12">
      <NGridItem>
        <NCard class="ws-stat-card">
          <NStatistic label="总连接数" :value="totalConnections" />
        </NCard>
      </NGridItem>
      <NGridItem>
        <NCard class="ws-stat-card">
          <NStatistic label="活跃连接" :value="activeConnections" />
        </NCard>
      </NGridItem>
      <NGridItem>
        <NCard class="ws-stat-card">
          <NStatistic label="总订阅数" :value="totalSubscriptions" />
        </NCard>
      </NGridItem>
      <NGridItem>
        <NCard class="ws-stat-card">
          <NStatistic label="活跃订阅" :value="activeSubscriptions" />
        </NCard>
      </NGridItem>
      <NGridItem>
        <NCard class="ws-stat-card">
          <NStatistic label="在线用户" :value="onlineUsers" />
        </NCard>
      </NGridItem>
    </NGrid>

    <!-- 交易所选择和连接控制 -->
    <NCard title="WebSocket连接管理" :bordered="false" size="small" class="card-wrapper">
      <div class="ws-connection-manager">
        <div class="ws-channels exchanges-wrapper">
          <NButton
            v-for="exchange in exchangeOptions"
            :key="exchange.value"
            :type="selectedExchange === exchange.value ? 'primary' : 'default'"
            class="ws-exchange-btn"
            @click="selectedExchange = exchange.value"
          >
            {{ exchange.label }}
          </NButton>
        </div>
        
        <NDivider vertical />
        
        <div class="ws-connection-status">
          <span class="status-label">连接状态:</span>
          <NSpin :show="wsConnectionLoading" size="small">
            <NTag :type="wsConnectionStatus.includes('已连接') ? 'success' : 'error'" size="medium">
              {{ wsConnectionStatus }}
            </NTag>
          </NSpin>
        </div>
        
        <div class="ws-connection-actions">
          <NButton 
            type="primary" 
            :loading="wsConnectionLoading" 
            :disabled="wsConnectionStatus.includes('已连接')"
            @click="createWebSocketConnection"
          >
            <template #icon>
              <SvgIcon icon="ic:round-play-arrow" />
            </template>
            创建连接
          </NButton>
          
          <NButton 
            type="error" 
            :loading="wsConnectionLoading" 
            :disabled="!wsConnectionStatus.includes('已连接')"
            @click="closeWebSocketConnection"
          >
            <template #icon>
              <SvgIcon icon="ic:round-close" />
            </template>
            断开连接
          </NButton>
          
          <NButton 
            type="info" 
            @click="resubscribeForUser"
          >
            <template #icon>
              <SvgIcon icon="ic:round-refresh" />
            </template>
            重新订阅
          </NButton>
        </div>
      </div>
    </NCard>

    <!-- 搜索区域 -->
    <WsChannelSearch v-model:model="searchParams" @reset="resetSearchParams" @search="getDataByPage" />

    <!-- WebSocket频道表格 -->
    <NCard title="WebSocket频道" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <div class="flex items-center gap-8px">
          <NButton size="small" type="primary" @click="getData">
            <template #icon>
              <SvgIcon icon="ic:round-refresh" />
            </template>
            刷新
          </NButton>
        </div>
      </template>

      <NDataTable
        :columns="columns"
        :data="data"
        :loading="loading"
        :scroll-x="1000"
        size="small"
        :row-key="(row: any) => row.rowId?.toString() || ''"
        :pagination="mobilePagination"
        class="h-full"
        flex-height
      />
      <div class="ws-footer-info">
        <div>最后更新: {{ lastHeartbeat }}</div>
      </div>
    </NCard>

    <!-- 订阅列表 -->
    <NCard title="订阅列表" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <NButton size="small" type="primary" @click="getUserSubscriptions">
          <template #icon>
            <SvgIcon icon="ic:round-refresh" />
          </template>
          刷新订阅
        </NButton>
      </template>
      <div class="subscription-tabs">
        <NTabs v-model:value="activeSubscriptionTab" type="line" animated>
          <NTabPane name="all" tab="全部">
            <div class="ws-table-container">
              <NDataTable
                :columns="subscriptionColumns"
                :data="filteredSubscriptions"
                :loading="loading"
                :scroll-x="1000"
                :row-class-name="() => 'data-table-row'"
                size="small"
                empty="暂无数据"
                :row-key="(row: any) => row.id?.toString() || ''"
                :single-line="false"
                class="h-full"
                flex-height
              />
            </div>
          </NTabPane>
          <NTabPane name="private" tab="私有频道">
            <div class="ws-table-container">
              <NDataTable
                :columns="subscriptionColumns"
                :data="filteredSubscriptions"
                :loading="loading"
                :scroll-x="1000"
                :row-class-name="() => 'data-table-row'"
                size="small"
                empty="暂无数据"
                :row-key="(row: any) => row.id?.toString() || ''"
                :single-line="false"
                class="h-full"
                flex-height
              />
            </div>
          </NTabPane>
          <NTabPane name="business" tab="业务频道">
            <div class="ws-table-container">
              <NDataTable
                :columns="subscriptionColumns"
                :data="filteredSubscriptions"
                :loading="loading"
                :scroll-x="1000"
                :row-class-name="() => 'data-table-row'"
                size="small"
                empty="暂无数据"
                :row-key="(row: any) => row.id?.toString() || ''"
                :single-line="false"
                class="h-full"
                flex-height
              />
            </div>
          </NTabPane>
          <NTabPane name="public" tab="公共频道">
            <div class="ws-table-container">
              <NDataTable
                :columns="subscriptionColumns"
                :data="filteredSubscriptions"
                :loading="loading"
                :scroll-x="1000"
                :row-class-name="() => 'data-table-row'"
                size="small"
                empty="暂无数据"
                :row-key="(row: any) => row.id?.toString() || ''"
                :single-line="false"
                class="h-full"
                flex-height
              />
            </div>
          </NTabPane>
        </NTabs>
      </div>
    </NCard>

    <!-- 详情模态框 -->
    <NModal
      v-model:show="showDetailModal"
      preset="card"
      title="频道详情"
      style="max-width: 650px; width: 90%"
      @close="handleCloseDetail"
    >
      <NSpin :show="!currentChannel">
        <div v-if="currentChannel" class="channel-detail">
          <NDescriptions bordered :column="1" label-placement="left">
            <NDescriptionsItem label="交易所">
              {{ currentChannel.exchangeCode }}
            </NDescriptionsItem>
            <NDescriptionsItem label="频道类型">
              <NTag
                :type="
                  currentChannel.wsType === 'public'
                    ? 'info'
                    : currentChannel.wsType === 'private'
                      ? 'success'
                      : 'warning'
                "
                size="small"
              >
                {{
                  currentChannel.wsType === 'public'
                    ? '公共频道'
                    : currentChannel.wsType === 'private'
                      ? '私有频道'
                      : '业务频道'
                }}
              </NTag>
            </NDescriptionsItem>
            <NDescriptionsItem label="频道名称">
              <NTag v-if="currentChannel.channel" type="info" size="small">
                {{ currentChannel.channel }}
              </NTag>
              <span v-else>无</span>
            </NDescriptionsItem>
            <NDescriptionsItem label="订阅状态">
              <NTag :type="channelSubscriptions[currentChannel.channel || ''] ? 'success' : 'default'" size="small">
                {{ channelSubscriptions[currentChannel.channel || ''] ? '已订阅' : '未订阅' }}
              </NTag>
            </NDescriptionsItem>
            <NDescriptionsItem label="状态">
              <NTag :type="currentChannel.statusFlag === '1' ? 'success' : 'error'" size="small">
                {{ currentChannel.statusFlag === '1' ? '已连接' : '已断开' }}
              </NTag>
            </NDescriptionsItem>
            <NDescriptionsItem label="最后心跳">
              {{ currentChannel.updateTime || '-' }}
            </NDescriptionsItem>
            <NDescriptionsItem label="备注">
              {{ currentChannel.remark || '无' }}
            </NDescriptionsItem>
          </NDescriptions>

          <div class="modal-footer">
            <NSpace>
              <NButton quaternary @click="handleCloseDetail">
                <template #icon>
                  <SvgIcon icon="ic:round-close" />
                </template>
                关闭
              </NButton>
              <NButton
                v-if="currentChannel.wsType !== 'public'"
                :type="currentChannel.statusFlag === '1' ? 'error' : 'warning'"
                @click="handleToggleConnection(currentChannel)"
              >
                <template #icon>
                  <SvgIcon v-if="currentChannel.statusFlag === '1'" icon="ic:round-close" />
                  <SvgIcon v-else icon="ic:round-play-arrow" />
                </template>
                {{ currentChannel.statusFlag === '1' ? '断开连接' : '重新连接' }}
              </NButton>
              <NButton
                type="primary"
                @click="resubscribeForUser"
              >
                <template #icon>
                  <SvgIcon icon="ic:round-refresh" />
                </template>
                重新订阅
              </NButton>
            </NSpace>
          </div>
        </div>
      </NSpin>
    </NModal>
  </div>
</template>

<style scoped lang="scss">
.ws-stat-card {
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  border-radius: 0.75rem;
  margin-bottom: 0;
}

.ws-channels {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.ws-exchange-btn {
  min-width: 90px;
  font-size: 0.98rem;
  transition: all 0.2s;
}

.ws-connection-manager {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.ws-connection-status {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-label {
  font-weight: 500;
}

.ws-connection-actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.subscription-tabs {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.subscription-tabs :deep(.n-tabs-nav) {
  flex-shrink: 0;
}

.subscription-tabs :deep(.n-tab-pane) {
  flex: 1;
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.ws-footer-info {
  display: flex;
  justify-content: flex-end;
  font-size: 0.85rem;
  color: #666;
  margin-top: 12px;
  flex-shrink: 0;
}

.channel-detail {
  margin-top: 1rem;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 1.5rem;
}

.ws-table-container {
  flex: 1;
  overflow: auto;
  display: flex;
  flex-direction: column;
}

/* 表格自适应高度 */
:deep(.n-data-table-wrapper),
:deep(.n-data-table-base-table),
:deep(.n-data-table-base-table-body) {
  height: 100%;
}

.flex-center {
  display: flex;
  align-items: center;
  justify-content: center;
}

.gap-8px {
  gap: 8px;
}

@media screen and (max-width: 800px) {
  :deep(.n-data-table-base-table-body) {
    max-height: calc(100vh - 400px - var(--calc-footer-height, 0px));
  }
}

@media screen and (max-width: 802px) {
  :deep(.n-data-table-base-table-body) {
    max-height: calc(100vh - 473px - var(--calc-footer-height, 0px));
  }
}

:deep(.n-card-header__main) {
  min-width: 69px !important;
}
</style>
