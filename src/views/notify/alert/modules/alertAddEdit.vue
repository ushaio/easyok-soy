<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import {
  NButton,
  NCard,
  NDrawer,
  NDrawerContent,
  NForm,
  NFormItem,
  NIcon,
  NInput,
  NInputNumber,
  NSelect,
  NSpace,
  NSwitch,
  NTag,
  NText,
  NTooltip,
  useMessage
} from 'naive-ui';
import { fetchCreateUserAlert, fetchUpdateUserAlert, fetchUserAlertDetail } from '@/service/api/alert/alertConfig';

// Props
interface Props {
  /** 弹窗可见性 */
  visible: boolean;
  /** 操作类型 */
  operateType: 'add' | 'edit';
  /** 行数据 */
  rowData?: Api.System.Alert | null;
}

interface Emits {
  (e: 'update:visible', visible: boolean): void;
  (e: 'submitted'): void;
}

const props = withDefaults(defineProps<Props>(), {
  rowData: null
});

const emit = defineEmits<Emits>();

const visible = defineModel<boolean>('visible', {
  default: false
});

// 消息提示
const message = useMessage();

// 表单引用和状态
const formRef = ref<any>(null);
const submitLoading = ref(false);

// 市场数据
const currentPrice = ref('--');
const priceChangeRate = ref(0);
const volume = ref('--');

// 表单数据
const defaultFormData: Api.System.AlertOperateParams = {
  alertName: '',
  notifyType: 'system',
  status: '1',
  remark: '',
  instId: '',
  alertType: 'price',
  condition: 'gte',
  threshold: 0,
  exchangeCode: 'okx'
};

const formData = reactive({ ...defaultFormData });

// 计算属性
const modalTitle = computed(() => {
  return props.operateType === 'add' ? '新增预警' : '编辑预警';
});

const isEdit = computed(() => props.operateType === 'edit');

// 交易对选项
const instIdOptions = [
  { label: 'BTC-USDT', value: 'BTC-USDT' },
  { label: 'ETH-USDT', value: 'ETH-USDT' },
  { label: 'SOL-USDT', value: 'SOL-USDT' },
  { label: 'DOGE-USDT', value: 'DOGE-USDT' },
  { label: 'ADA-USDT', value: 'ADA-USDT' },
  { label: 'DOT-USDT', value: 'DOT-USDT' }
];

// 预警类型选项
const alertTypeOptions = [
  {
    label: '价格预警',
    value: 'price',
    icon: 'ic-round-attach-money',
    description: '当价格达到指定条件时触发预警',
    color: '#18a058'
  },
  {
    label: '涨跌幅预警',
    value: 'change',
    icon: 'ic-round-trending-up',
    description: '当涨跌幅达到指定百分比时触发预警',
    color: '#2080f0'
  },
  {
    label: '成交量预警',
    value: 'volume',
    icon: 'ic-round-bar-chart',
    description: '当成交量达到指定条件时触发预警',
    color: '#f0a020'
  },
  {
    label: '持仓预警',
    value: 'position',
    icon: 'ic-round-account-balance-wallet',
    description: '当持仓量达到指定条件时触发预警',
    color: '#d03050'
  }
];

// 条件选项
const conditionOptions = {
  price: [
    { label: '大于等于', value: 'gte' },
    { label: '小于等于', value: 'lte' },
    { label: '突破', value: 'break_above' },
    { label: '跌破', value: 'break_below' }
  ],
  change: [
    { label: '上涨超过', value: 'gte' },
    { label: '下跌超过', value: 'lte' }
  ],
  volume: [
    { label: '大于等于', value: 'gte' },
    { label: '小于等于', value: 'lte' }
  ],
  position: [
    { label: '大于等于', value: 'gte' },
    { label: '小于等于', value: 'lte' },
    { label: '增加超过', value: 'break_above' },
    { label: '减少超过', value: 'break_below' }
  ]
};

// 通知方式选项
const notifyTypeOptions = [
  {
    label: '系统通知',
    value: 'system',
    icon: 'ic-round-notifications',
    color: '#18a058'
  },
  {
    label: '邮件通知',
    value: 'email',
    icon: 'ic-round-email',
    color: '#2080f0'
  },
  {
    label: '短信通知',
    value: 'sms',
    disabled: true,
    icon: 'ic-round-sms',
    color: '#909399'
  },
  {
    label: '微信通知',
    value: 'wechat',
    disabled: true,
    icon: 'ic-round-chat',
    color: '#909399'
  },
  {
    label: '飞书通知',
    value: 'feishu',
    disabled: true,
    icon: 'ic-round-chat-bubble',
    color: '#909399'
  }
];

// 交易所选项
const exchangeOptions = [
  {
    label: '欧易',
    value: 'okx',
    icon: 'ic-round-currency-exchange',
    color: '#18a058'
  },
  {
    label: '币安',
    value: 'binance',
    disabled: true,
    icon: 'ic-round-currency-exchange',
    color: '#909399'
  }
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
    trigger: 'change',
    type: 'number',
    min: 0
  },
  notifyType: {
    required: true,
    message: '请选择通知方式',
    trigger: 'change'
  }
};

// 监听弹窗显示状态
watch(
  () => props.visible,
  visible => {
    if (visible) {
      initForm();
    }
  }
);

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

// 初始化表单
async function initForm() {
  if (props.operateType === 'edit' && props.rowData) {
    // 编辑模式：加载详细数据
    try {
      const { data } = await fetchUserAlertDetail(props.rowData.id);
      Object.assign(formData, {
        id: data.id,
        alertName: data.alertName,
        notifyType: data.notifyType,
        status: data.status,
        remark: data.remark,
        instId: data.instId,
        alertType: data.alertType,
        condition: data.condition,
        threshold: data.threshold,
        exchangeCode: data.exchangeCode || 'okx'
      });
    } catch (error) {
      message.error('加载预警详情失败');
    }
  } else {
    // 新增模式：重置表单
    Object.assign(formData, { ...defaultFormData });
  }

  // 加载市场数据
  if (formData.instId) {
    await fetchMarketData(formData.instId);
  }
}

// 获取市场数据
async function fetchMarketData(instId: string) {
  try {
    // TODO: 实现获取市场数据的逻辑
    // 临时使用模拟数据
    const mockData = {
      price: '50000.00',
      changeRate: 2.5,
      volume: '1,234,567,890'
    };

    currentPrice.value = mockData.price;
    priceChangeRate.value = mockData.changeRate;
    volume.value = mockData.volume;
  } catch (error) {
    console.error('获取市场数据失败:', error);
    resetMarketData();
  }
}

// 重置市场数据
function resetMarketData() {
  currentPrice.value = '--';
  priceChangeRate.value = 0;
  volume.value = '--';
}

// 预警类型变化时重置相关字段
function handleAlertTypeChange() {
  formData.condition = 'gte';
  formData.threshold = 0;
}

// 获取当前预警类型的条件选项
const currentConditionOptions = computed(() => {
  return conditionOptions[formData.alertType] || [];
});

// 获取阈值单位
const thresholdUnit = computed(() => {
  switch (formData.alertType) {
    case 'change':
      return '%';
    case 'price':
      return 'USDT';
    case 'volume':
      return '';
    case 'position':
      return '';
    default:
      return '';
  }
});

// 获取阈值精度
const thresholdPrecision = computed(() => {
  switch (formData.alertType) {
    case 'price':
      return formData.instId?.includes('-') ? 2 : 8;
    case 'change':
      return 2;
    case 'volume':
      return 2;
    case 'position':
      return 4;
    default:
      return 2;
  }
});

// 关闭弹窗
function closeDrawer() {
  visible.value = false;
}

// 提交表单
async function handleSubmit() {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();
    submitLoading.value = true;

    if (props.operateType === 'add') {
      await fetchCreateUserAlert(formData);
      message.success('创建预警成功');
    } else {
      await fetchUpdateUserAlert(formData);
      message.success('更新预警成功');
    }

    closeDrawer();
    emit('submitted');
  } catch (error) {
    if (error instanceof Error) {
      message.error(error.message);
    }
  } finally {
    submitLoading.value = false;
  }
}

// 获取预警类型信息
function getAlertTypeInfo(type: string) {
  return (
    alertTypeOptions.find(option => option.value === type) || {
      icon: 'ic-round-help',
      color: '#909399'
    }
  );
}

// 智能推荐阈值
function getRecommendedThreshold() {
  if (!formData.instId || !currentPrice.value || currentPrice.value === '--') return 0;

  const price = Number.parseFloat(currentPrice.value);
  if (isNaN(price)) return 0;

  switch (formData.alertType) {
    case 'price':
      return formData.condition === 'gte' ? price * 1.05 : price * 0.95;
    case 'change':
      return 5; // 默认5%
    case 'volume':
      return 1000000; // 默认100万
    case 'position':
      return 1000; // 默认1000
    default:
      return 0;
  }
}

// 应用推荐阈值
function applyRecommendedThreshold() {
  formData.threshold = getRecommendedThreshold();
}

// 获取条件符号
function getConditionSymbol(condition: string) {
  const symbolMap = {
    gte: '≥',
    lte: '≤',
    break_above: '↗',
    break_below: '↘'
  };
  return symbolMap[condition] || condition;
}

// 格式化阈值显示
function formatThresholdValue(value: number) {
  if (!value) return '0';

  switch (formData.alertType) {
    case 'price':
      return value.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: thresholdPrecision.value
      });
    case 'change':
      return value.toFixed(2);
    case 'volume':
      return value.toLocaleString('en-US');
    case 'position':
      return value.toLocaleString('en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 4
      });
    default:
      return value.toString();
  }
}

// 获取条件描述
function getConditionDescription() {
  if (!formData.instId || !formData.condition || !formData.threshold) return '';

  const conditionTexts = {
    gte: '大于等于',
    lte: '小于等于',
    break_above: '突破',
    break_below: '跌破'
  };

  const typeTexts = {
    price: '价格',
    change: '涨跌幅',
    volume: '成交量',
    position: '持仓量'
  };

  const conditionText = conditionTexts[formData.condition] || formData.condition;
  const typeText = typeTexts[formData.alertType] || formData.alertType;
  const thresholdText = formatThresholdValue(formData.threshold);

  return `当 ${formData.instId} 的${typeText}${conditionText} ${thresholdText}${thresholdUnit.value} 时触发预警`;
}

// 监听弹窗显示状态
watch(visible, () => {
  if (visible.value) {
    initForm();
  }
});
</script>

<template>
  <NDrawer v-model:show="visible" :title="modalTitle" display-directive="show" :width="720" class="max-w-90%">
    <NDrawerContent :title="modalTitle" :native-scrollbar="false" closable>
      <template #header-extra>
        <NSpace align="center">
          <NIcon size="18" :color="isEdit ? '#f0a020' : '#18a058'">
            <icon-ic-round-notifications />
          </NIcon>
          <NTag v-if="isEdit" type="warning" size="small">编辑模式</NTag>
          <NTag v-else type="success" size="small">新增模式</NTag>
        </NSpace>
      </template>

      <!-- 当前币种价格显示区域 -->
      <NCard v-if="formData.instId" class="market-info-card" size="small">
        <template #header>
          <NSpace align="center" justify="space-between" :size="12">
            <NSpace align="center" :size="8">
              <NIcon size="18" color="rgba(255, 255, 255, 0.9)">
                <icon-ic-round-trending-up />
              </NIcon>
              <span class="market-title">{{ formData.instId }} 实时行情</span>
            </NSpace>
            <NTag class="exchange-tag" size="small">{{ formData.exchangeCode?.toUpperCase() }}</NTag>
          </NSpace>
        </template>

        <div class="market-info">
          <div class="price-section">
            <div class="price-info">
              <div class="current-price">
                <span class="price-value">{{ currentPrice }}</span>
                <span class="price-unit">USDT</span>
              </div>
              <div class="price-change" :class="{ positive: priceChangeRate >= 0, negative: priceChangeRate < 0 }">
                <NIcon size="16" class="trend-icon">
                  <icon-ic-round-trending-up v-if="priceChangeRate >= 0" />
                  <icon-ic-round-trending-down v-else />
                </NIcon>
                <span class="change-text">{{ priceChangeRate >= 0 ? '+' : '' }}{{ priceChangeRate }}%</span>
              </div>
            </div>
          </div>

          <div class="market-stats">
            <div class="stat-item">
              <span class="stat-label">24h成交量</span>
              <span class="stat-value">{{ volume }}</span>
            </div>
          </div>
        </div>
      </NCard>

      <!-- 智能提示卡片 -->
      <NCard v-if="formData.instId && formData.alertType" class="smart-tip-card" size="small">
        <template #header>
          <NSpace align="center">
            <NIcon size="16" color="#2080f0">
              <icon-ic-round-lightbulb />
            </NIcon>
            <span>智能建议</span>
          </NSpace>
        </template>

        <NSpace align="center" justify="space-between">
          <NText depth="2">
            基于当前市场情况，建议阈值：{{ getRecommendedThreshold().toFixed(thresholdPrecision) }}{{ thresholdUnit }}
          </NText>
          <NButton size="small" type="primary" ghost @click="applyRecommendedThreshold">
            <template #icon>
              <NIcon><icon-ic-round-auto-fix-high /></NIcon>
            </template>
            应用建议
          </NButton>
        </NSpace>
      </NCard>

      <!-- 表单 -->
      <NForm
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-placement="left"
        label-width="110px"
        require-mark-placement="right-hanging"
        class="alert-form"
      >
        <!-- 基础信息 -->
        <div class="form-section">
          <div class="section-title">
            <NIcon size="14" color="#18a058">
              <icon-ic-round-info />
            </NIcon>
            <span>基础信息</span>
          </div>

          <NFormItem label="预警名称" path="alertName">
            <NInput
              v-model:value="formData.alertName"
              placeholder="请输入预警名称，如：BTC突破50000"
              clearable
              maxlength="50"
              show-count
            />
          </NFormItem>

          <NFormItem label="交易对" path="instId">
            <NSelect
              v-model:value="formData.instId"
              filterable
              placeholder="请选择币种或交易对"
              :options="instIdOptions"
              clearable
            />
          </NFormItem>

          <NFormItem label="交易所" path="exchangeCode">
            <NSelect v-model:value="formData.exchangeCode" placeholder="请选择交易所" :options="exchangeOptions">
              <template #option="{ node, option }">
                <NSpace align="center">
                  <NIcon size="16" :color="option.disabled ? '#909399' : option.color">
                    <component :is="`icon-${option.icon}`" />
                  </NIcon>
                  <span>{{ option.label }}</span>
                  <NTag v-if="option.disabled" size="small" type="warning">暂未开放</NTag>
                </NSpace>
              </template>
            </NSelect>
          </NFormItem>
        </div>

        <!-- 预警类型 -->
        <div class="form-section">
          <div class="section-title">
            <NIcon size="14" color="#2080f0">
              <icon-ic-round-category />
            </NIcon>
            <span>预警类型</span>
          </div>

          <NFormItem label="预警类型" path="alertType">
            <NSelect
              v-model:value="formData.alertType"
              placeholder="请选择预警类型"
              :options="alertTypeOptions"
              clearable
              @update:value="handleAlertTypeChange"
            >
              <template #option="{ node, option }">
                <div class="alert-type-option">
                  <NSpace align="center">
                    <NIcon size="16" :color="option.color">
                      <component :is="`icon-${option.icon}`" />
                    </NIcon>
                    <div class="option-content">
                      <div class="option-label">{{ option.label }}</div>
                      <NText depth="3" class="option-desc">{{ option.description }}</NText>
                    </div>
                  </NSpace>
                </div>
              </template>
            </NSelect>
          </NFormItem>
        </div>

        <!-- 条件配置 -->
        <div v-if="formData.alertType" class="form-section">
          <div class="section-title">
            <NIcon size="14" :color="getAlertTypeInfo(formData.alertType).color">
              <component :is="`icon-${getAlertTypeInfo(formData.alertType).icon}`" />
            </NIcon>
            <span>{{ alertTypeOptions.find(t => t.value === formData.alertType)?.label }}设置</span>
          </div>

          <NFormItem label="触发条件" path="condition">
            <NSelect
              v-model:value="formData.condition"
              placeholder="请选择触发条件"
              :options="currentConditionOptions"
              clearable
            />
          </NFormItem>

          <NFormItem label="阈值设置" path="threshold">
            <NSpace align="center">
              <NInputNumber
                v-model:value="formData.threshold"
                placeholder="请输入阈值"
                :precision="thresholdPrecision"
                :min="0"
                style="flex: 1"
                clearable
              >
                <template #suffix>
                  <NText depth="3">{{ thresholdUnit }}</NText>
                </template>
              </NInputNumber>
              <NTooltip trigger="hover">
                <template #trigger>
                  <NButton size="small" circle quaternary type="info" @click="applyRecommendedThreshold">
                    <template #icon>
                      <NIcon><icon-ic-round-auto-fix-high /></NIcon>
                    </template>
                  </NButton>
                </template>
                应用智能推荐阈值
              </NTooltip>
            </NSpace>
          </NFormItem>

          <!-- 条件预览 -->
          <NFormItem v-if="formData.instId && formData.condition && formData.threshold" label="预警条件">
            <div class="condition-preview">
              <div class="preview-content">
                <span class="symbol">{{ formData.instId }}</span>
                <span class="operator">{{ getConditionSymbol(formData.condition) }}</span>
                <span class="threshold">{{ formatThresholdValue(formData.threshold) }}</span>
                <span class="unit">{{ thresholdUnit }}</span>
              </div>
              <div class="preview-description">
                <NText depth="3" class="desc">
                  {{ getConditionDescription() }}
                </NText>
              </div>
            </div>
          </NFormItem>
        </div>

        <!-- 通知设置 -->
        <div class="form-section">
          <div class="section-title">
            <NIcon size="14" color="#f0a020">
              <icon-ic-round-notifications />
            </NIcon>
            <span>通知设置</span>
          </div>

          <NFormItem label="通知方式" path="notifyType">
            <NSelect
              v-model:value="formData.notifyType"
              placeholder="请选择通知方式"
              multiple
              :options="notifyTypeOptions.filter(opt => !opt.disabled)"
            >
              <template #option="{ node, option }">
                <NSpace align="center">
                  <NIcon size="16" :color="option.color">
                    <component :is="`icon-${option.icon}`" />
                  </NIcon>
                  <span>{{ option.label }}</span>
                </NSpace>
              </template>
            </NSelect>
          </NFormItem>

          <NFormItem label="预警状态" path="status">
            <div class="status-control">
              <div class="switch-container">
                <NSwitch
                  :value="formData.status === '1'"
                  size="large"
                  class="status-switch"
                  @update:value="(value: boolean) => (formData.status = value ? '1' : '0')"
                >
                  <template #checked>
                    <div class="switch-content checked">
                      <NIcon size="16" class="switch-icon">
                        <icon-ic-round-notifications-active />
                      </NIcon>
                      <span class="switch-text">启用</span>
                    </div>
                  </template>
                  <template #unchecked>
                    <div class="switch-content unchecked">
                      <NIcon size="16" class="switch-icon">
                        <icon-ic-round-notifications-off />
                      </NIcon>
                      <span class="switch-text">停用</span>
                    </div>
                  </template>
                </NSwitch>
                <div class="status-badge" :class="{ active: formData.status === '1' }">
                  <NIcon size="12" class="badge-icon">
                    <icon-ic-round-circle />
                  </NIcon>
                  <span class="badge-text">
                    {{ formData.status === '1' ? '运行中' : '已停用' }}
                  </span>
                </div>
              </div>
              <div class="status-description">
                <NText depth="3" class="desc-text">
                  {{ formData.status === '1' ? '预警已启用，满足条件时将发送通知' : '预警已停用，不会发送通知' }}
                </NText>
              </div>
            </div>
          </NFormItem>

          <NFormItem label="备注信息" path="remark">
            <NInput
              v-model:value="formData.remark"
              type="textarea"
              placeholder="请输入备注信息（可选），如：重要支撑位预警"
              :autosize="{ minRows: 2, maxRows: 4 }"
              maxlength="200"
              show-count
            />
          </NFormItem>
        </div>
      </NForm>

      <template #footer>
        <NSpace :size="16">
          <NButton @click="closeDrawer">
            <template #icon>
              <NIcon><icon-ic-round-close /></NIcon>
            </template>
            取消
          </NButton>
          <NButton type="primary" :loading="submitLoading" @click="handleSubmit">
            <template #icon>
              <NIcon>
                <icon-ic-round-check v-if="!submitLoading" />
              </NIcon>
            </template>
            {{ isEdit ? '更新预警' : '创建预警' }}
          </NButton>
        </NSpace>
      </template>
    </NDrawerContent>
  </NDrawer>
</template>

<style scoped>
/* 市场信息卡片样式 */
.market-info-card {
  background: linear-gradient(135deg, #1e3a8a 0%, #3730a3 50%, #581c87 100%);
  border: none;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 12px;
  box-shadow: 0 4px 20px rgba(30, 58, 138, 0.25);
}

.market-info-card :deep(.n-card-header) {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  padding: 12px 16px;
}

.market-info-card :deep(.n-card__content) {
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(20px);
  padding: 12px;
}

.market-title {
  font-size: 14px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.95);
}

.exchange-tag {
  background: rgba(34, 197, 94, 0.2);
  color: #22c55e;
  border: 1px solid rgba(34, 197, 94, 0.3);
  backdrop-filter: blur(10px);
}

.market-info {
  color: white;
}

.price-section {
  margin-bottom: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
}

.price-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.current-price {
  display: flex;
  align-items: baseline;
  gap: 3px;
}

.price-value {
  font-size: 20px;
  font-weight: 700;
  color: #fff;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.price-unit {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 500;
}

.price-change {
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 4px 8px;
  border-radius: 4px;
  backdrop-filter: blur(10px);
  font-weight: 600;
  transition: all 0.3s ease;
}

.price-change.positive {
  background: rgba(34, 197, 94, 0.2);
  border: 1px solid rgba(34, 197, 94, 0.3);
}

.price-change.negative {
  background: rgba(239, 68, 68, 0.2);
  border: 1px solid rgba(239, 68, 68, 0.3);
}

.trend-icon {
  color: inherit;
}

.price-change.positive .trend-icon {
  color: #22c55e;
}

.price-change.negative .trend-icon {
  color: #ef4444;
}

.change-text {
  font-size: 12px;
  color: inherit;
}

.price-change.positive .change-text {
  color: #22c55e;
}

.price-change.negative .change-text {
  color: #ef4444;
}

.market-stats {
  display: grid;
  grid-template-columns: 1fr;
  gap: 6px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  backdrop-filter: blur(10px);
}

.stat-label {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 500;
}

.stat-value {
  font-size: 12px;
  font-weight: 600;
  color: white;
}

/* 智能提示卡片样式 */
.smart-tip-card {
  border-radius: 8px;
  border: 1px solid #e0f2fe;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
  margin-bottom: 8px;
  box-shadow: 0 1px 8px rgba(2, 132, 199, 0.06);
}

.smart-tip-card :deep(.n-card-header) {
  background: rgba(2, 132, 199, 0.08);
  border-bottom: 1px solid rgba(2, 132, 199, 0.15);
  padding: 8px 12px;
}

.smart-tip-card :deep(.n-card__content) {
  padding: 12px;
}

.dark .smart-tip-card {
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  border-color: #334155;
}

.dark .smart-tip-card :deep(.n-card-header) {
  background: rgba(59, 130, 246, 0.1);
  border-bottom-color: rgba(59, 130, 246, 0.2);
}

/* 表单样式 */
.alert-form {
  padding: 4px 0;
}

.alert-form :deep(.n-form-item) {
  margin-bottom: 8px;
}

.alert-form :deep(.n-form-item-label) {
  font-weight: 600;
  color: #374151;
  font-size: 13px;
}

/* 表单分区样式 */
.form-section {
  margin-bottom: 12px;
  padding: 12px;
  background: rgba(248, 250, 252, 0.8);
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 8px;
  padding-bottom: 6px;
  border-bottom: 1px solid #e5e7eb;
}

.dark .form-section {
  background: rgba(30, 41, 59, 0.8);
  border-color: #475569;
}

.dark .section-title {
  color: #f1f5f9;
  border-bottom-color: #475569;
}

.dark .alert-form :deep(.n-form-item-label) {
  color: #e2e8f0;
}

/* 预警状态开关样式 */
.status-control {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.switch-container {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-switch :deep(.n-switch) {
  --n-rail-height: 24px;
  --n-rail-width: 56px;
  --n-button-width: 20px;
  --n-button-height: 20px;
  --n-rail-border-radius: 12px;
  --n-button-border-radius: 10px;
}

.switch-content {
  display: flex;
  align-items: center;
  gap: 2px;
  font-size: 11px;
  font-weight: 600;
}

.switch-content.checked {
  color: #ffffff;
}

.switch-content.unchecked {
  color: #6b7280;
}

.status-badge {
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 3px 6px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.status-badge.active {
  background: rgba(34, 197, 94, 0.1);
  color: #16a34a;
  border: 1px solid rgba(34, 197, 94, 0.2);
}

.status-badge:not(.active) {
  background: rgba(107, 114, 128, 0.1);
  color: #6b7280;
  border: 1px solid rgba(107, 114, 128, 0.2);
}

.badge-icon {
  animation: pulse 2s infinite;
}

.status-badge.active .badge-icon {
  color: #16a34a;
}

.status-badge:not(.active) .badge-icon {
  color: #6b7280;
}

.badge-text {
  font-size: 10px;
}

.status-description {
  padding: 6px 8px;
  background: rgba(249, 250, 251, 0.8);
  border-radius: 4px;
  border-left: 2px solid #e5e7eb;
}

.desc-text {
  font-size: 11px;
  line-height: 1.3;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.5;
  }
}

/* 选项内容样式 */
.option-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.option-label {
  font-weight: 500;
  line-height: 1.4;
}

.option-desc {
  font-size: 12px;
  line-height: 1.3;
}

/* 预警类型选项样式 */
.alert-type-option {
  padding: 8px 0;
  width: 100%;
}

.alert-type-option :deep(.n-text) {
  line-height: 1.4;
}

/* 表单输入框增强样式 */
.alert-form :deep(.n-input),
.alert-form :deep(.n-input-number),
.alert-form :deep(.n-select) {
  border-radius: 8px;
  transition: all 0.2s ease;
}

.alert-form :deep(.n-input:hover),
.alert-form :deep(.n-input-number:hover),
.alert-form :deep(.n-select:hover) {
  border-color: #2080f0;
}

/* 开关组件样式增强 */
.alert-form :deep(.n-switch) {
  --n-rail-height: 24px;
  --n-rail-width: 48px;
  --n-button-width: 20px;
  --n-button-height: 20px;
}

/* 卡片阴影增强 */
.market-info-card,
.smart-tip-card {
  transition: all 0.3s ease;
}

.market-info-card:hover,
.smart-tip-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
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
.dark .alert-form :deep(.n-form-item-label) {
  color: #e2e8f0;
}

/* 动画效果 */
.market-info-card,
.smart-tip-card,
.form-section {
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
