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
  NInput,
  NInputNumber,
  NSelect,
  NSpace,
  NSwitch,
  NText,
  useMessage
} from 'naive-ui';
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
  <NDrawer v-model:show="visible" display-directive="show" :width="650" class="max-w-90%">
    <NDrawerContent :title="drawerTitle" :native-scrollbar="false" closable>
      <!-- 当前资产概览 -->
      <NCard title="资产概览" size="small">
        <NSpace vertical size="small">
          <NSpace justify="space-between">
            <NText>总资产价值(USDT)</NText>
            <NText type="success" style="font-size: 20px; font-weight: bold">
              {{ totalAssetValue }}
            </NText>
          </NSpace>
          <NSpace justify="space-between">
            <NText size="small">24h变化</NText>
            <NText :type="assetChangeRate >= 0 ? 'success' : 'error'" size="small">
              {{ assetChangeRate >= 0 ? '+' : '' }}{{ assetChangeRate }}%
            </NText>
          </NSpace>
          <NSpace justify="space-between">
            <NText size="small">可用余额</NText>
            <NText size="small">{{ availableBalance }}</NText>
          </NSpace>
        </NSpace>
      </NCard>

      <!-- 表单 -->
      <NForm ref="formRef" :model="model" :rules="rules">
        <NGrid responsive="screen" item-responsive>
          <NFormItemGi :span="24" label="预警名称" path="alertName">
            <NInput v-model:value="model.alertName" placeholder="请输入资产预警名称" />
          </NFormItemGi>

          <NFormItemGi :span="24" label="预警类型" path="alertType">
            <NSelect
              v-model:value="model.alertType"
              placeholder="请选择资产预警类型"
              :options="alertTypeOptions"
              @update:value="handleAlertTypeChange"
            />
          </NFormItemGi>

          <NFormItemGi v-if="model.alertType === 'TOTAL_ASSET'" :span="24" label="资产条件" path="condition">
            <NSelect v-model:value="model.condition" placeholder="请选择条件" :options="assetConditionOptions" />
          </NFormItemGi>

          <NFormItemGi v-if="model.alertType === 'TOTAL_ASSET'" :span="24" label="资产阈值(USDT)" path="threshold">
            <NInputNumber
              v-model:value="model.threshold"
              placeholder="请输入资产阈值"
              :precision="2"
              :min="0"
              clearable
            />
          </NFormItemGi>

          <NFormItemGi v-if="model.alertType === 'ASSET_CHANGE'" :span="24" label="变化条件" path="condition">
            <NSelect v-model:value="model.condition" placeholder="请选择条件" :options="changeConditionOptions" />
          </NFormItemGi>

          <NFormItemGi v-if="model.alertType === 'ASSET_CHANGE'" :span="24" label="变化幅度(%)" path="threshold">
            <NInputNumber
              v-model:value="model.threshold"
              placeholder="请输入变化幅度"
              :precision="2"
              :min="0"
              clearable
            />
          </NFormItemGi>

          <NFormItemGi v-if="model.alertType === 'POSITION_RATIO'" :span="24" label="币种" path="currency">
            <NSelect v-model:value="model.currency" placeholder="请选择币种" :options="currencyOptions" filterable />
          </NFormItemGi>

          <NFormItemGi v-if="model.alertType === 'POSITION_RATIO'" :span="24" label="持仓比例条件" path="condition">
            <NSelect v-model:value="model.condition" placeholder="请选择条件" :options="ratioConditionOptions" />
          </NFormItemGi>

          <NFormItemGi v-if="model.alertType === 'POSITION_RATIO'" :span="24" label="持仓比例(%)" path="threshold">
            <NInputNumber
              v-model:value="model.threshold"
              placeholder="请输入持仓比例"
              :precision="2"
              :min="0"
              :max="100"
              clearable
            />
          </NFormItemGi>

          <NFormItemGi v-if="model.alertType === 'PROFIT_LOSS'" :span="24" label="盈亏条件" path="condition">
            <NSelect v-model:value="model.condition" placeholder="请选择条件" :options="profitLossConditionOptions" />
          </NFormItemGi>

          <NFormItemGi v-if="model.alertType === 'PROFIT_LOSS'" :span="24" label="盈亏金额(USDT)" path="threshold">
            <NInputNumber v-model:value="model.threshold" placeholder="请输入盈亏金额" :precision="2" clearable />
          </NFormItemGi>

          <NFormItemGi :span="24" label="通知方式" path="notifyTypes">
            <NCheckboxGroup v-model:value="model.notifyTypes">
              <NSpace>
                <NCheckbox value="SYSTEM">系统通知</NCheckbox>
                <NCheckbox value="EMAIL">邮件</NCheckbox>
                <NCheckbox value="SMS">短信</NCheckbox>
              </NSpace>
            </NCheckboxGroup>
          </NFormItemGi>

          <NFormItemGi :span="12" label="状态" path="status">
            <NSwitch v-model:value="model.status" checked-value="1" unchecked-value="0">
              <template #checked>启用</template>
              <template #unchecked>停用</template>
            </NSwitch>
          </NFormItemGi>

          <NFormItemGi :span="24" label="备注" path="remark">
            <NInput
              v-model:value="model.remark"
              type="textarea"
              placeholder="请输入备注信息"
              :autosize="{ minRows: 2, maxRows: 5 }"
            />
          </NFormItemGi>
        </NGrid>
      </NForm>

      <!-- 资产分布图表区域 -->
      <NCard title="资产分布" size="small">
        <div
          class="asset-chart"
          style="height: 250px; background-color: #f5f7fa; display: flex; justify-content: center; align-items: center"
        >
          <NText depth="3">资产分布饼图 - 集成实际图表组件</NText>
        </div>
      </NCard>

      <template #footer>
        <NSpace :size="16">
          <NButton @click="closeDrawer">取消</NButton>
          <NButton type="primary" :loading="submitLoading" @click="handleSubmit">确定</NButton>
        </NSpace>
      </template>
    </NDrawerContent>
  </NDrawer>
</template>

<style scoped>
.asset-chart {
  border-radius: 3px;
}
</style>
