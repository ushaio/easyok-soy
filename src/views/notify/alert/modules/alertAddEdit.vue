<script setup>
import { reactive, ref, watch } from 'vue';
import {
  NButton,
  NCard,
  NCheckbox,
  NCheckboxGroup,
  NDrawer,
  NForm,
  NFormItem,
  NInput,
  NInputNumber,
  NSelect,
  NSpace,
  NSwitch,
  NText,
  NIcon,
  NTag,
  NDivider,
  NAlert,
  useMessage
} from 'naive-ui';
import { 
  RiseOutlined, 
  FallOutlined, 
  BellOutlined,
  TagOutlined,
  BarChartOutlined,
  WalletOutlined,
  ExclamationCircleOutlined
} from '@vicons/antd';
import { fetchCreateAlert, fetchGetCryptoPrice, fetchUpdateAlert } from '@/service/api/alert/alert';

// 消息提示
const message = useMessage();

// 抽屉状态
const show = ref(false);
const isEdit = ref(false);
const submitLoading = ref(false);
const formRef = ref(null);

// 市场数据
const currentPrice = ref('--');
const priceChangeRate = ref(0);
const volume = ref('--');

// 表单数据
const defaultFormData = {
  alertName: '',
  instId: '',
  alertType: 'PRICE',
  condition: '',
  threshold: null,
  notifyTypes: ['SYSTEM'],
  status: '1',
  remark: ''
};

const formData = reactive({ ...defaultFormData });

// 交易对选项
const instIdOptions = [
  { label: 'BTC-USDT', value: 'BTC-USDT' },
  { label: 'ETH-USDT', value: 'ETH-USDT' },
  { label: 'SOL-USDT', value: 'SOL-USDT' },
  { label: 'BTC', value: 'BTC' },
  { label: 'ETH', value: 'ETH' },
  { label: 'SOL', value: 'SOL' }
];

// 预警类型选项
const alertTypeOptions = [
  { 
    label: '价格预警', 
    value: 'PRICE',
    icon: TagOutlined,
    description: '当价格达到指定条件时触发预警'
  },
  { 
    label: '涨跌幅预警', 
    value: 'CHANGE',
    icon: BarChartOutlined,
    description: '当涨跌幅达到指定百分比时触发预警'
  },
  { 
    label: '成交量预警', 
    value: 'VOLUME',
    icon: BarChartOutlined,
    description: '当成交量达到指定条件时触发预警'
  },
  { 
    label: '持仓预警', 
    value: 'POSITION',
    icon: WalletOutlined,
    description: '当持仓量达到指定条件时触发预警'
  }
];

// 获取预警类型的图标和颜色
const getAlertTypeInfo = (type) => {
  const typeMap = {
    PRICE: { icon: TagOutlined, color: '#18a058' },
    CHANGE: { icon: BarChartOutlined, color: '#2080f0' },
    VOLUME: { icon: BarChartOutlined, color: '#f0a020' },
    POSITION: { icon: WalletOutlined, color: '#d03050' }
  };
  return typeMap[type] || { icon: ExclamationCircleOutlined, color: '#909399' };
};

// 持仓条件选项
const positionConditionOptions = [
  { label: '大于等于', value: 'GTE' },
  { label: '小于等于', value: 'LTE' },
  { label: '增加超过', value: 'INCREASE_ABOVE' },
  { label: '减少超过', value: 'DECREASE_BELOW' }
];

// 表单校验规则
const rules = {
  alertName: {
    required: true,
    message: '请输入预警名称',
    trigger: 'blur'
  },
  instId: {
    required: true,
    message: '请选择交易对',
    trigger: 'change'
  },
  alertType: {
    required: true,
    message: '请选择预警类型',
    trigger: 'change'
  },
  condition: {
    required: true,
    message: '请选择条件',
    trigger: 'change'
  },
  threshold: {
    required: true,
    message: '请输入阈值',
    trigger: 'change'
  },
  notifyTypes: {
    type: 'array',
    required: true,
    message: '请至少选择一种通知方式',
    trigger: 'change'
  }
};

// 监听instId变化，加载最新价格
watch(
  () => formData.instId,
  async newVal => {
    if (newVal) {
      await fetchMarketData(newVal);
    } else {
      resetMarketData();
    }
  }
);

// 获取市场数据
const fetchMarketData = async instId => {
  try {
    // 实际开发中替换为真实API调用
    // const response = await fetchGetCryptoPrice(instId);
    // currentPrice.value = response.data.price;
    // priceChangeRate.value = response.data.changeRate;
    // volume.value = response.data.volume;

    // 模拟数据
    if (instId === 'BTC-USDT') {
      currentPrice.value = '42356.78';
      priceChangeRate.value = 2.45;
      volume.value = '1.23B';
    } else if (instId === 'ETH-USDT') {
      currentPrice.value = '2245.32';
      priceChangeRate.value = -0.85;
      volume.value = '432.5M';
    } else if (instId === 'SOL-USDT') {
      currentPrice.value = '98.76';
      priceChangeRate.value = 5.68;
      volume.value = '156.3M';
    } else {
      resetMarketData();
    }
  } catch (error) {
    message.error('获取市场数据失败');
    resetMarketData();
  }
};

// 重置市场数据
const resetMarketData = () => {
  currentPrice.value = '--';
  priceChangeRate.value = 0;
  volume.value = '--';
};

// 预警类型变化时重置相关字段
const handleAlertTypeChange = () => {
  formData.condition = '';
  formData.threshold = null;
};

// 交易对变化处理
const handleInstrumentChange = async value => {
  await fetchMarketData(value);
};

// 打开抽屉
const open = (data = null) => {
  if (data) {
    isEdit.value = true;
    Object.assign(formData, data);
  } else {
    isEdit.value = false;
    Object.assign(formData, defaultFormData);
  }
  show.value = true;

  if (formData.instId) {
    fetchMarketData(formData.instId);
  }
};

// 提交表单
const submitForm = () => {
  formRef.value?.validate(async errors => {
    if (errors) return;

    submitLoading.value = true;
    try {
      // 实际开发时替换为真实API调用
      // if (isEdit.value) {
      //   await fetchUpdateAlert(formData);
      // } else {
      //   await fetchCreateAlert(formData);
      // }

      // 模拟API调用
      setTimeout(() => {
        message.success(isEdit.value ? '更新成功' : '创建成功');
        show.value = false;
        emit('refresh');
        submitLoading.value = false;
      }, 500);
    } catch (error) {
      message.error(isEdit.value ? '更新失败' : '创建失败');
      submitLoading.value = false;
    }
  });
};

// 事件
const emit = defineEmits(['refresh']);

// 对外暴露方法
defineExpose({
  open
});
</script>

<template>
  <NDrawer v-model:show="show" :width="700" placement="right">
    <template #header>
      <NSpace align="center">
        <NIcon size="20" :color="isEdit ? '#f0a020' : '#18a058'">
          <ExclamationCircleOutlined />
        </NIcon>
        <span>{{ isEdit ? '编辑预警' : '新增预警' }}</span>
      </NSpace>
    </template>
    
    <div class="alert-form-container">
      <!-- 当前币种价格显示区域 -->
      <NCard v-if="formData.instId" class="market-info-card" size="small">
        <template #header>
          <NSpace align="center">
            <NIcon size="16" color="#18a058">
              <BarChartOutline />
            </NIcon>
            <span>实时行情</span>
          </NSpace>
        </template>
        
        <div class="market-info">
          <div class="price-section">
            <div class="symbol-name">{{ formData.instId }}</div>
            <div class="current-price">
              <span class="price-value">{{ currentPrice }}</span>
              <span class="price-unit">USDT</span>
            </div>
          </div>
          
          <div class="market-stats">
            <div class="stat-item">
              <span class="stat-label">24h涨跌幅</span>
              <div class="stat-value">
                <NIcon 
                  size="14" 
                  :color="priceChangeRate >= 0 ? '#18a058' : '#d03050'"
                  style="margin-right: 4px"
                >
                  <TrendingUpOutline v-if="priceChangeRate >= 0" />
                  <TrendingDownOutline v-else />
                </NIcon>
                <NText :type="priceChangeRate >= 0 ? 'success' : 'error'" strong>
                  {{ priceChangeRate >= 0 ? '+' : '' }}{{ priceChangeRate }}%
                </NText>
              </div>
            </div>
            <div class="stat-item">
              <span class="stat-label">24h成交量</span>
              <span class="stat-value">{{ volume }}</span>
            </div>
          </div>
        </div>
      </NCard>

      <!-- 预警类型选择提示 -->
      <NAlert v-if="!formData.alertType" type="info" style="margin-bottom: 16px">
        <template #icon>
          <NIcon><BellOutlined /></NIcon>
        </template>
        请先选择预警类型以配置相应的预警条件
      </NAlert>

      <!-- 表单 -->
      <NCard class="form-card" size="small">
        <template #header>
          <NSpace align="center">
            <NIcon size="16" color="#2080f0">
              <BellOutlined />
            </NIcon>
            <span>预警配置</span>
          </NSpace>
        </template>

        <NForm
          ref="formRef"
          :model="formData"
          :rules="rules"
          label-placement="left"
          label-width="100px"
          require-mark-placement="right-hanging"
          class="alert-form"
        >
          <NFormItem label="预警名称" path="alertName">
            <NInput 
              v-model:value="formData.alertName" 
              placeholder="请输入预警名称"
              clearable
            />
          </NFormItem>

          <NFormItem label="交易对" path="instId">
            <NSelect
              v-model:value="formData.instId"
              filterable
              placeholder="请选择币种或交易对"
              :options="instIdOptions"
              @update:value="handleInstrumentChange"
              clearable
            />
          </NFormItem>

          <NFormItem label="预警类型" path="alertType">
            <NSelect
              v-model:value="formData.alertType"
              placeholder="请选择预警类型"
              :options="alertTypeOptions"
              @update:value="handleAlertTypeChange"
              clearable
            >
              <template #option="{ node, option }">
                <div class="alert-type-option">
                  <NSpace align="center">
                    <NIcon size="16" :color="getAlertTypeInfo(option.value).color">
                      <component :is="option.icon" />
                    </NIcon>
                    <div>
                      <div>{{ option.label }}</div>
                      <NText depth="3" style="font-size: 12px">{{ option.description }}</NText>
                    </div>
                  </NSpace>
                </div>
              </template>
            </NSelect>
          </NFormItem>

          <!-- 价格预警配置 -->
          <template v-if="formData.alertType === 'PRICE'">
            <NDivider style="margin: 16px 0">
              <NText depth="2">价格预警设置</NText>
            </NDivider>
            
            <NFormItem label="价格条件" path="condition">
              <NSelect 
                v-model:value="formData.condition" 
                placeholder="请选择条件" 
                :options="priceConditionOptions"
                clearable
              />
            </NFormItem>

            <NFormItem label="价格阈值" path="threshold">
              <NInputNumber
                v-model:value="formData.threshold"
                placeholder="请输入价格阈值"
                :precision="formData.instId?.includes('-') ? 2 : 8"
                style="width: 100%"
                clearable
              >
                <template #suffix>
                  <NText depth="3">USDT</NText>
                </template>
              </NInputNumber>
            </NFormItem>
          </template>

          <!-- 涨跌幅预警配置 -->
          <template v-if="formData.alertType === 'CHANGE'">
            <NDivider style="margin: 16px 0">
              <NText depth="2">涨跌幅预警设置</NText>
            </NDivider>
            
            <NFormItem label="涨跌幅条件" path="condition">
              <NSelect 
                v-model:value="formData.condition" 
                placeholder="请选择条件" 
                :options="changeConditionOptions"
                clearable
              />
            </NFormItem>

            <NFormItem label="涨跌幅阈值" path="threshold">
              <NInputNumber 
                v-model:value="formData.threshold" 
                placeholder="请输入涨跌幅阈值" 
                :precision="2"
                style="width: 100%"
                clearable
              >
                <template #suffix>
                  <NText depth="3">%</NText>
                </template>
              </NInputNumber>
            </NFormItem>
          </template>

          <!-- 成交量预警配置 -->
          <template v-if="formData.alertType === 'VOLUME'">
            <NDivider style="margin: 16px 0">
              <NText depth="2">成交量预警设置</NText>
            </NDivider>
            
            <NFormItem label="成交量条件" path="condition">
              <NSelect 
                v-model:value="formData.condition" 
                placeholder="请选择条件" 
                :options="volumeConditionOptions"
                clearable
              />
            </NFormItem>

            <NFormItem label="成交量阈值" path="threshold">
              <NInputNumber 
                v-model:value="formData.threshold" 
                placeholder="请输入成交量阈值" 
                :precision="2"
                style="width: 100%"
                clearable
              />
            </NFormItem>
          </template>

          <!-- 持仓预警配置 -->
          <template v-if="formData.alertType === 'POSITION'">
            <NDivider style="margin: 16px 0">
              <NText depth="2">持仓预警设置</NText>
            </NDivider>
            
            <NFormItem label="持仓条件" path="condition">
              <NSelect 
                v-model:value="formData.condition" 
                placeholder="请选择条件" 
                :options="positionConditionOptions"
                clearable
              />
            </NFormItem>

            <NFormItem label="持仓阈值" path="threshold">
              <NInputNumber 
                v-model:value="formData.threshold" 
                placeholder="请输入持仓阈值" 
                :precision="4"
                style="width: 100%"
                clearable
              />
            </NFormItem>
          </template>

          <NDivider style="margin: 16px 0">
            <NText depth="2">通知设置</NText>
          </NDivider>

          <NFormItem label="通知方式" path="notifyTypes">
            <NCheckboxGroup v-model:value="formData.notifyTypes">
              <NSpace>
                <NCheckbox value="SYSTEM">
                  <NSpace align="center" size="small">
                    <NIcon size="14"><BellOutlined /></NIcon>
                    <span>系统通知</span>
                  </NSpace>
                </NCheckbox>
                <NCheckbox value="EMAIL">
                  <NSpace align="center" size="small">
                    <NIcon size="14"><BellOutlined /></NIcon>
                    <span>邮件</span>
                  </NSpace>
                </NCheckbox>
                <NCheckbox value="SMS">
                  <NSpace align="center" size="small">
                    <NIcon size="14"><BellOutlined /></NIcon>
                    <span>短信</span>
                  </NSpace>
                </NCheckbox>
              </NSpace>
            </NCheckboxGroup>
          </NFormItem>

          <NFormItem label="预警状态" path="status">
            <NSwitch v-model:value="formData.status" checked-value="1" unchecked-value="0">
              <template #checked>
                <NSpace align="center" size="small">
                  <NIcon size="14" color="#18a058"><BellOutlined /></NIcon>
                  <span>启用</span>
                </NSpace>
              </template>
              <template #unchecked>
                <span>停用</span>
              </template>
            </NSwitch>
          </NFormItem>

          <NFormItem label="备注信息" path="remark">
            <NInput
              v-model:value="formData.remark"
              type="textarea"
              placeholder="请输入备注信息（可选）"
              :autosize="{ minRows: 2, maxRows: 4 }"
            />
          </NFormItem>
        </NForm>
      </NCard>

      <!-- K线图区域 -->
      <NCard v-if="formData.instId" class="chart-card" size="small">
        <template #header>
          <NSpace align="center">
            <NIcon size="16" color="#f0a020">
              <BarChartOutlined />
            </NIcon>
            <span>K线走势</span>
            <NTag size="small" type="info">{{ formData.instId }}</NTag>
          </NSpace>
        </template>
        
        <div class="kline-chart">
          <NText depth="3">K线图区域 - 集成实际K线图组件</NText>
        </div>
      </NCard>

      <!-- 底部操作按钮 -->
      <div class="form-actions">
        <NSpace>
          <NButton size="medium" @click="show = false">
            取消
          </NButton>
          <NButton 
            type="primary" 
            size="medium"
            :loading="submitLoading" 
            @click="submitForm"
          >
            <template #icon>
              <NIcon><BellOutlined /></NIcon>
            </template>
            {{ isEdit ? '更新预警' : '创建预警' }}
          </NButton>
        </NSpace>
      </div>
    </div>
  </NDrawer>
</template>

<style scoped>
.alert-form-container {
  padding: 20px 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 市场信息卡片样式 */
.market-info-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 12px;
  overflow: hidden;
}

.market-info-card :deep(.n-card-header) {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  color: white;
}

.market-info-card :deep(.n-card__content) {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
}

.market-info {
  color: white;
}

.price-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.symbol-name {
  font-size: 16px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
}

.current-price {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.price-value {
  font-size: 24px;
  font-weight: bold;
  color: #fff;
}

.price-unit {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.market-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
}

.stat-value {
  display: flex;
  align-items: center;
  font-size: 14px;
  font-weight: 500;
  color: white;
}

/* 表单卡片样式 */
.form-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.form-card :deep(.n-card-header) {
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  border-bottom: 1px solid #e0e6ed;
}

.alert-form {
  padding: 8px 0;
}

.alert-form :deep(.n-form-item) {
  margin-bottom: 20px;
}

.alert-form :deep(.n-form-item-label) {
  font-weight: 500;
  color: #2c3e50;
}

/* 预警类型选项样式 */
.alert-type-option {
  padding: 8px 0;
  width: 100%;
}

.alert-type-option :deep(.n-text) {
  line-height: 1.4;
}

/* K线图卡片样式 */
.chart-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.chart-card :deep(.n-card-header) {
  background: linear-gradient(135deg, #ffeaa7 0%, #fab1a0 100%);
  border-bottom: 1px solid #e0e6ed;
}

.kline-chart {
  height: 280px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 8px;
  display: flex;
  justify-content: center;
  align-items: center;
  border: 2px dashed #dee2e6;
  transition: all 0.3s ease;
}

.kline-chart:hover {
  border-color: #adb5bd;
  background: linear-gradient(135deg, #f1f3f4 0%, #e1e5e9 100%);
}

/* 底部操作按钮样式 */
.form-actions {
  display: flex;
  justify-content: flex-end;
  padding: 20px 0 0;
  border-top: 1px solid #e0e6ed;
  margin-top: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .market-stats {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  
  .price-section {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .current-price {
    align-self: flex-end;
  }
}

/* 暗色主题适配 */
.dark .form-card :deep(.n-card-header) {
  background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
  border-bottom-color: #4a5568;
}

.dark .chart-card :deep(.n-card-header) {
  background: linear-gradient(135deg, #e67e22 0%, #d35400 100%);
  border-bottom-color: #4a5568;
}

.dark .kline-chart {
  background: linear-gradient(135deg, #2d3748 0%, #4a5568 100%);
  border-color: #4a5568;
}

.dark .kline-chart:hover {
  border-color: #718096;
  background: linear-gradient(135deg, #374151 0%, #4b5563 100%);
}

.dark .form-actions {
  border-top-color: #4a5568;
}

/* 动画效果 */
.alert-form-container > * {
  animation: slideInUp 0.3s ease-out;
}

@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 表单项聚焦效果 */
.alert-form :deep(.n-input:focus-within),
.alert-form :deep(.n-input-number:focus-within),
.alert-form :deep(.n-select:focus-within) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(32, 128, 240, 0.15);
  transition: all 0.2s ease;
}
</style>
