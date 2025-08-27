<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import type { FormInst } from 'naive-ui';
import {
  NButton,
  NCard,
  NCheckbox,
  NCheckboxGroup,
  NDrawer,
  NDrawerContent,
  NForm,
  NFormItem,
  NFormItemGi,
  NGrid,
  NIcon,
  NInput,
  NInputNumber,
  NSelect,
  NSpace,
  NSwitch,
  NText,
  useMessage
} from 'naive-ui';
import { RetweetOutlined } from '@vicons/antd';
import { fetchCreateAssetAlert, fetchGetAssetInfo, fetchUpdateAssetAlert } from '@/service/api/alert/asset-alert';

// 消息提示
const message = useMessage();

defineOptions({
  name: 'AssetAlertAddEdit'
});

interface Props {
  /** the type of operation */
  operateType?: 'add' | 'edit';
  /** the edit row data */
  rowData?: Api.Alert.AssetAlert | null;
}

const props = withDefaults(defineProps<Props>(), {
  operateType: 'add',
  rowData: null
});

interface Emits {
  (e: 'submitted'): void;
}

const emit = defineEmits<Emits>();

const visible = defineModel<boolean>('visible', {
  default: false
});

const isEdit = computed(() => props.operateType === 'edit');
const submitLoading = ref(false);
const formRef = ref<FormInst>();

const drawerTitle = computed(() => {
  const titles: Record<'add' | 'edit', string> = {
    add: '新增资产预警',
    edit: '编辑资产预警'
  };
  return titles[props.operateType];
});

// 资产数据
const totalAssetValue = ref('--');
const assetChangeRate = ref(0);
const availableBalance = ref('--');

type Model = {
  alertName: string;
  alertType: string;
  condition: string;
  threshold: number | null;
  currency: string;
  notifyTypes: string[];
  status: string;
  remark: string;
};

const model: Model = reactive(createDefaultModel());

function createDefaultModel(): Model {
  return {
    alertName: '',
    alertType: 'TOTAL_ASSET',
    condition: '',
    threshold: null,
    currency: '',
    notifyTypes: ['SYSTEM'],
    status: '1',
    remark: ''
  };
}

// 资产预警类型选项
const alertTypeOptions = [
  { label: '总资产预警', value: 'TOTAL_ASSET' },
  { label: '资产变化预警', value: 'ASSET_CHANGE' },
  { label: '持仓比例预警', value: 'POSITION_RATIO' },
  { label: '盈亏预警', value: 'PROFIT_LOSS' }
];

// 资产条件选项
const assetConditionOptions = [
  { label: '大于等于', value: 'GTE' },
  { label: '小于等于', value: 'LTE' }
];

// 变化条件选项
const changeConditionOptions = [
  { label: '上涨超过', value: 'RISE_ABOVE' },
  { label: '下跌超过', value: 'FALL_BELOW' }
];

// 比例条件选项
const ratioConditionOptions = [
  { label: '大于等于', value: 'GTE' },
  { label: '小于等于', value: 'LTE' }
];

// 盈亏条件选项
const profitLossConditionOptions = [
  { label: '盈利超过', value: 'PROFIT_ABOVE' },
  { label: '亏损超过', value: 'LOSS_ABOVE' }
];

// 币种选项
const currencyOptions = [
  { label: 'BTC', value: 'BTC' },
  { label: 'ETH', value: 'ETH' },
  { label: 'SOL', value: 'SOL' },
  { label: 'USDT', value: 'USDT' },
  { label: 'BNB', value: 'BNB' },
  { label: 'ADA', value: 'ADA' },
  { label: 'DOT', value: 'DOT' },
  { label: 'LINK', value: 'LINK' }
];

type RuleKey = Extract<keyof Model, 'alertName' | 'alertType' | 'condition' | 'threshold' | 'currency' | 'notifyTypes'>;

const rules: Record<RuleKey, App.Global.FormRule> = {
  alertName: {
    required: true,
    message: '请输入预警名称',
    trigger: 'blur'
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
  currency: {
    required: true,
    message: '请选择币种',
    trigger: 'change'
  },
  notifyTypes: {
    type: 'array',
    required: true,
    message: '请至少选择一种通知方式',
    trigger: 'change'
  }
};

// 获取资产信息
const fetchAssetInfo = async () => {
  try {
    // 实际开发中替换为真实API调用
    // const response = await fetchGetAssetInfo();
    // totalAssetValue.value = response.data.totalValue;
    // assetChangeRate.value = response.data.changeRate;
    // availableBalance.value = response.data.availableBalance;

    // 模拟数据
    totalAssetValue.value = '12,345.67';
    assetChangeRate.value = 3.25;
    availableBalance.value = '8,234.12';
  } catch (error) {
    message.error('获取资产信息失败');
    resetAssetInfo();
  }
};

// 重置资产信息
const resetAssetInfo = () => {
  totalAssetValue.value = '--';
  assetChangeRate.value = 0;
  availableBalance.value = '--';
};

// 动态计算属性
const showConditionSelect = computed(() => {
  return model.alertType && model.alertType !== 'POSITION_RATIO';
});

const showCurrencySelect = computed(() => {
  return model.alertType === 'POSITION_RATIO';
});

const conditionLabel = computed(() => {
  switch (model.alertType) {
    case 'TOTAL_ASSET':
      return '资产条件';
    case 'ASSET_CHANGE':
      return '变化条件';
    case 'POSITION_RATIO':
      return '比例条件';
    case 'PROFIT_LOSS':
      return '盈亏条件';
    default:
      return '条件';
  }
});

const thresholdLabel = computed(() => {
  switch (model.alertType) {
    case 'TOTAL_ASSET':
      return '资产阈值';
    case 'ASSET_CHANGE':
      return '变化幅度';
    case 'POSITION_RATIO':
      return '持仓比例';
    case 'PROFIT_LOSS':
      return '盈亏金额';
    default:
      return '阈值';
  }
});

const thresholdPlaceholder = computed(() => {
  switch (model.alertType) {
    case 'TOTAL_ASSET':
      return '如：50000';
    case 'ASSET_CHANGE':
      return '如：10（表示10%）';
    case 'POSITION_RATIO':
      return '如：20（表示20%）';
    case 'PROFIT_LOSS':
      return '如：1000';
    default:
      return '输入阈值';
  }
});

const thresholdUnit = computed(() => {
  switch (model.alertType) {
    case 'TOTAL_ASSET':
    case 'PROFIT_LOSS':
      return 'USDT';
    case 'ASSET_CHANGE':
    case 'POSITION_RATIO':
      return '%';
    default:
      return '';
  }
});

const thresholdMin = computed(() => {
  return model.alertType === 'PROFIT_LOSS' ? undefined : 0;
});

const thresholdMax = computed(() => {
  return model.alertType === 'POSITION_RATIO' ? 100 : undefined;
});

const currentConditionOptions = computed(() => {
  switch (model.alertType) {
    case 'TOTAL_ASSET':
      return assetConditionOptions;
    case 'ASSET_CHANGE':
      return changeConditionOptions;
    case 'POSITION_RATIO':
      return ratioConditionOptions;
    case 'PROFIT_LOSS':
      return profitLossConditionOptions;
    default:
      return [];
  }
});

// 预警预览相关函数
function getAlertTypeText(): string {
  const typeMap: Record<string, string> = {
    TOTAL_ASSET: '总资产',
    ASSET_CHANGE: '资产变化',
    POSITION_RATIO: '持仓比例',
    PROFIT_LOSS: '盈亏'
  };
  return typeMap[model.alertType] || '未知类型';
}

function getConditionText(): string {
  const conditionMap: Record<string, string> = {
    GTE: '大于等于',
    LTE: '小于等于',
    RISE_ABOVE: '上涨超过',
    FALL_BELOW: '下跌超过',
    PROFIT_ABOVE: '盈利超过',
    LOSS_ABOVE: '亏损超过'
  };
  return conditionMap[model.condition] || '';
}

function getNotifyTypesText(): string {
  const typeMap: Record<string, string> = {
    SYSTEM: '系统通知',
    EMAIL: '邮件',
    SMS: '短信'
  };
  return model.notifyTypes.map(type => typeMap[type]).join('、') || '未设置';
}

function handleInitModel() {
  Object.assign(model, createDefaultModel());

  if (props.operateType === 'edit' && props.rowData) {
    Object.assign(model, props.rowData);
  }
}

function closeDrawer() {
  visible.value = false;
}

// 预警类型变化时重置相关字段
function handleAlertTypeChange() {
  model.condition = '';
  model.threshold = null;
  model.currency = '';
}

async function handleSubmit() {
  await formRef.value?.validate();

  submitLoading.value = true;
  try {
    const { alertName, alertType, condition, threshold, currency, notifyTypes, status, remark } = model;

    const payload = {
      alertName,
      alertType,
      condition,
      threshold,
      currency,
      notifyTypes,
      status,
      remark
    };

    // 实际开发时替换为真实API调用
    // const { error } = isEdit.value
    //   ? await fetchUpdateAssetAlert({ ...payload, id: props.rowData?.id })
    //   : await fetchCreateAssetAlert(payload);
    // if (error) return;

    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500));

    message.success(isEdit.value ? '更新成功' : '创建成功');
    closeDrawer();
    emit('submitted');
  } catch (error) {
    message.error(isEdit.value ? '更新失败' : '创建失败');
  } finally {
    submitLoading.value = false;
  }
}

watch(visible, () => {
  if (visible.value) {
    handleInitModel();
    // 加载资产信息
    fetchAssetInfo();
  }
});

watch(
  () => model.alertType,
  () => {
    handleAlertTypeChange();
  }
);

defineExpose({
  open: () => {
    visible.value = true;
  }
});
</script>

<template>
  <NDrawer v-model:show="visible" display-directive="show" :width="680" class="max-w-95%">
    <NDrawerContent :title="drawerTitle" :native-scrollbar="false" closable>
      <div class="drawer-content">
        <!-- 当前资产概览 - 优化为更紧凑的展示 -->
        <div class="asset-overview-section">
          <NCard size="small" class="asset-overview-card">
            <template #header>
              <div class="card-header">
                <span>当前资产概览</span>
                <NButton text size="tiny" @click="fetchAssetInfo">
                  <template #icon>
                    <NIcon><RetweetOutlined /></NIcon>
                  </template>
                  刷新
                </NButton>
              </div>
            </template>
            
            <div class="asset-stats">
              <div class="stat-item primary">
                <div class="stat-label">总资产价值</div>
                <div class="stat-value">{{ totalAssetValue }} <span class="unit">USDT</span></div>
              </div>
              
              <div class="stat-divider"></div>
              
              <div class="stat-item">
                <div class="stat-label">24h变化</div>
                <div class="stat-value" :class="assetChangeRate >= 0 ? 'positive' : 'negative'">
                  {{ assetChangeRate >= 0 ? '+' : '' }}{{ assetChangeRate }}%
                </div>
              </div>
              
              <div class="stat-divider"></div>
              
              <div class="stat-item">
                <div class="stat-label">可用余额</div>
                <div class="stat-value">{{ availableBalance }} <span class="unit">USDT</span></div>
              </div>
            </div>
          </NCard>
        </div>

        <!-- 预警配置表单 -->
        <div class="form-section">
          <NForm ref="formRef" :model="model" :rules="rules" label-placement="top">
            <NCard size="small">
              <template #header>
                <span>预警配置</span>
              </template>
              
              <NGrid :x-gap="16" :y-gap="16" :cols="2" responsive="screen" item-responsive>
                <NFormItemGi :span="2" label="预警名称" path="alertName">
                  <NInput 
                    v-model:value="model.alertName" 
                    placeholder="输入预警名称，如：BTC跌破50000USDT预警" 
                    clearable
                  />
                </NFormItemGi>

                <NFormItemGi :span="1" label="预警类型" path="alertType">
                  <NSelect
                    v-model:value="model.alertType"
                    placeholder="选择预警类型"
                    :options="alertTypeOptions"
                    @update:value="handleAlertTypeChange"
                  />
                </NFormItemGi>

                <NFormItemGi :span="1" label="通知方式" path="notifyTypes">
                  <NCheckboxGroup v-model:value="model.notifyTypes">
                    <NSpace>
                      <NCheckbox value="SYSTEM" size="small">系统</NCheckbox>
                      <NCheckbox value="EMAIL" size="small">邮件</NCheckbox>
                      <NCheckbox value="SMS" size="small">短信</NCheckbox>
                    </NSpace>
                  </NCheckboxGroup>
                </NFormItemGi>

                <!-- 动态条件配置区域 -->
                <template v-if="model.alertType">
                  <NFormItemGi 
                    v-if="showConditionSelect" 
                    :span="1" 
                    :label="conditionLabel" 
                    path="condition"
                  >
                    <NSelect 
                      v-model:value="model.condition" 
                      placeholder="选择条件" 
                      :options="currentConditionOptions" 
                    />
                  </NFormItemGi>

                  <NFormItemGi 
                    v-if="showCurrencySelect" 
                    :span="1" 
                    label="币种" 
                    path="currency"
                  >
                    <NSelect 
                      v-model:value="model.currency" 
                      placeholder="选择币种" 
                      :options="currencyOptions" 
                      filterable 
                    />
                  </NFormItemGi>

                  <NFormItemGi 
                    :span="showCurrencySelect ? 2 : 1" 
                    :label="thresholdLabel" 
                    path="threshold"
                  >
                    <NInputNumber
                      v-model:value="model.threshold"
                      :placeholder="thresholdPlaceholder"
                      :precision="2"
                      :min="thresholdMin"
                      :max="thresholdMax"
                      clearable
                      class="w-full"
                    >
                      <template #suffix>
                        <span class="input-suffix">{{ thresholdUnit }}</span>
                      </template>
                    </NInputNumber>
                  </NFormItemGi>
                </template>

                <NFormItemGi :span="1" label="状态" path="status">
                  <NSwitch v-model:value="model.status" checked-value="1" unchecked-value="0">
                    <template #checked>启用</template>
                    <template #unchecked>停用</template>
                  </NSwitch>
                </NFormItemGi>

                <NFormItemGi :span="2" label="备注" path="remark">
                  <NInput
                    v-model:value="model.remark"
                    type="textarea"
                    placeholder="输入备注信息（可选）"
                    :autosize="{ minRows: 2, maxRows: 4 }"
                  />
                </NFormItemGi>
              </NGrid>
            </NCard>
          </NForm>
        </div>

        <!-- 预警预览 -->
        <div v-if="model.alertType && model.condition && model.threshold" class="preview-section">
          <NCard size="small">
            <template #header>
              <span>预警预览</span>
            </template>
            <div class="alert-preview">
              <NText class="preview-text">
                当 <NText type="primary">{{ getAlertTypeText() }}</NText>
                <template v-if="model.currency"> 
                  <NText type="warning">{{ model.currency }}</NText>
                </template>
                <NText type="info">{{ getConditionText() }}</NText>
                <NText type="error" style="font-weight: 600;">{{ model.threshold }}{{ thresholdUnit }}</NText>
                时，将通过 
                <NText type="success">{{ getNotifyTypesText() }}</NText> 
                向您发送预警通知。
              </NText>
            </div>
          </NCard>
        </div>
      </div>

      <template #footer>
        <div class="footer-actions">
          <NSpace :size="12">
            <NButton @click="closeDrawer">取消</NButton>
            <NButton type="primary" :loading="submitLoading" @click="handleSubmit">
              {{ isEdit ? '更新预警' : '创建预警' }}
            </NButton>
          </NSpace>
        </div>
      </template>
    </NDrawerContent>
  </NDrawer>
</template>

<style scoped>
.drawer-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 资产概览区域 */
.asset-overview-section {
  flex-shrink: 0;
}

.asset-overview-card {
  border-radius: 8px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.asset-stats {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.stat-item {
  flex: 1;
  text-align: center;
}

.stat-item.primary .stat-value {
  font-size: 20px;
  font-weight: bold;
  color: var(--primary-color);
}

.stat-label {
  font-size: 12px;
  color: var(--text-color-3);
  margin-bottom: 6px;
  font-weight: 500;
}

.stat-value {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-color);
  font-family: 'Roboto Mono', monospace;
  white-space: nowrap;
}

.stat-value.positive {
  color: var(--success-color);
}

.stat-value.negative {
  color: var(--error-color);
}

.unit {
  font-size: 12px;
  color: var(--text-color-3);
  font-weight: normal;
  margin-left: 2px;
}

.stat-divider {
  width: 1px;
  height: 40px;
  background-color: var(--border-color);
  flex-shrink: 0;
}

/* 表单区域 */
.form-section {
  flex: 1;
}

.input-suffix {
  font-size: 12px;
  color: var(--text-color-3);
  margin-right: 8px;
}

/* 预警预览区域 */
.preview-section {
  flex-shrink: 0;
}

.alert-preview {
  padding: 12px;
  background-color: var(--base-color);
  border-radius: 6px;
  border-left: 3px solid var(--primary-color);
}

.preview-text {
  font-size: 14px;
  line-height: 1.6;
}

/* 底部操作区域 */
.footer-actions {
  display: flex;
  justify-content: flex-end;
  padding: 12px 0;
  border-top: 1px solid var(--border-color);
  margin-top: 8px;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .asset-stats {
    flex-direction: column;
    gap: 12px;
  }
  
  .stat-divider {
    width: 100%;
    height: 1px;
  }
  
  .stat-item {
    text-align: left;
  }
}

/* 工具类 */
.w-full {
  width: 100%;
}
</style>
