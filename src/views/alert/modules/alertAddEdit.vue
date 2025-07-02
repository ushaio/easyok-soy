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
  useMessage
} from 'naive-ui';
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
  { label: '价格预警', value: 'PRICE' },
  { label: '涨跌幅预警', value: 'CHANGE' },
  { label: '成交量预警', value: 'VOLUME' },
  { label: '持仓预警', value: 'POSITION' }
];

// 价格条件选项
const priceConditionOptions = [
  { label: '大于等于', value: 'GTE' },
  { label: '小于等于', value: 'LTE' },
  { label: '突破', value: 'BREAK_ABOVE' },
  { label: '跌破', value: 'BREAK_BELOW' }
];

// 涨跌幅条件选项
const changeConditionOptions = [
  { label: '上涨超过', value: 'RISE_ABOVE' },
  { label: '下跌超过', value: 'FALL_BELOW' }
];

// 成交量条件选项
const volumeConditionOptions = [
  { label: '大于等于', value: 'GTE' },
  { label: '小于等于', value: 'LTE' }
];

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
  <NDrawer v-model:show="show" :title="isEdit ? '编辑预警' : '新增预警'" :width="650" placement="right">
    <NSpace vertical size="large" style="padding: 16px 0">
      <!-- 当前币种价格显示区域 -->
      <NCard v-if="formData.instId" title="当前行情" size="small">
        <NSpace vertical size="small">
          <NSpace justify="space-between">
            <NText>{{ formData.instId }}</NText>
            <NText type="success" style="font-size: 20px; font-weight: bold">
              {{ currentPrice }}
            </NText>
          </NSpace>
          <NSpace justify="space-between">
            <NText size="small">24h涨跌幅</NText>
            <NText :type="priceChangeRate >= 0 ? 'success' : 'error'" size="small">
              {{ priceChangeRate >= 0 ? '+' : '' }}{{ priceChangeRate }}%
            </NText>
          </NSpace>
          <NSpace justify="space-between">
            <NText size="small">24h成交量</NText>
            <NText size="small">{{ volume }}</NText>
          </NSpace>
        </NSpace>
      </NCard>

      <!-- 表单 -->
      <NForm
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-placement="left"
        label-width="auto"
        require-mark-placement="right-hanging"
      >
        <NFormItem label="预警名称" path="alertName">
          <NInput v-model:value="formData.alertName" placeholder="请输入预警名称" />
        </NFormItem>

        <NFormItem label="交易对" path="instId">
          <NSelect
            v-model:value="formData.instId"
            filterable
            placeholder="请选择币种或交易对"
            :options="instIdOptions"
            @update:value="handleInstrumentChange"
          />
        </NFormItem>

        <NFormItem label="预警类型" path="alertType">
          <NSelect
            v-model:value="formData.alertType"
            placeholder="请选择预警类型"
            :options="alertTypeOptions"
            @update:value="handleAlertTypeChange"
          />
        </NFormItem>

        <NFormItem v-if="formData.alertType === 'PRICE'" label="价格条件" path="condition">
          <NSelect v-model:value="formData.condition" placeholder="请选择条件" :options="priceConditionOptions" />
        </NFormItem>

        <NFormItem v-if="formData.alertType === 'PRICE'" label="价格阈值" path="threshold">
          <NInputNumber
            v-model:value="formData.threshold"
            placeholder="请输入价格阈值"
            :precision="formData.instId?.includes('-') ? 2 : 8"
            clearable
          />
        </NFormItem>

        <NFormItem v-if="formData.alertType === 'CHANGE'" label="涨跌幅条件" path="condition">
          <NSelect v-model:value="formData.condition" placeholder="请选择条件" :options="changeConditionOptions" />
        </NFormItem>

        <NFormItem v-if="formData.alertType === 'CHANGE'" label="涨跌幅阈值(%)" path="threshold">
          <NInputNumber v-model:value="formData.threshold" placeholder="请输入涨跌幅阈值" :precision="2" clearable />
        </NFormItem>

        <NFormItem v-if="formData.alertType === 'VOLUME'" label="成交量条件" path="condition">
          <NSelect v-model:value="formData.condition" placeholder="请选择条件" :options="volumeConditionOptions" />
        </NFormItem>

        <NFormItem v-if="formData.alertType === 'VOLUME'" label="成交量阈值" path="threshold">
          <NInputNumber v-model:value="formData.threshold" placeholder="请输入成交量阈值" :precision="2" clearable />
        </NFormItem>

        <NFormItem v-if="formData.alertType === 'POSITION'" label="持仓条件" path="condition">
          <NSelect v-model:value="formData.condition" placeholder="请选择条件" :options="positionConditionOptions" />
        </NFormItem>

        <NFormItem v-if="formData.alertType === 'POSITION'" label="持仓值" path="threshold">
          <NInputNumber v-model:value="formData.threshold" placeholder="请输入持仓阈值" :precision="4" clearable />
        </NFormItem>

        <NFormItem label="通知方式" path="notifyTypes">
          <NCheckboxGroup v-model:value="formData.notifyTypes">
            <NSpace>
              <NCheckbox value="SYSTEM">系统通知</NCheckbox>
              <NCheckbox value="EMAIL">邮件</NCheckbox>
              <NCheckbox value="SMS">短信</NCheckbox>
            </NSpace>
          </NCheckboxGroup>
        </NFormItem>

        <NFormItem label="状态" path="status">
          <NSwitch v-model:value="formData.status" checked-value="1" unchecked-value="0">
            <template #checked>启用</template>
            <template #unchecked>停用</template>
          </NSwitch>
        </NFormItem>

        <NFormItem label="备注" path="remark">
          <NInput
            v-model:value="formData.remark"
            type="textarea"
            placeholder="请输入备注信息"
            :autosize="{ minRows: 2, maxRows: 5 }"
          />
        </NFormItem>
      </NForm>

      <!-- K线图区域 -->
      <NCard v-if="formData.instId" title="K线走势" size="small">
        <div
          class="kline-chart"
          style="height: 300px; background-color: #f5f7fa; display: flex; justify-content: center; align-items: center"
        >
          <NText depth="3">K线图区域 - 集成实际K线图组件</NText>
        </div>
      </NCard>

      <!-- 底部按钮 -->
      <div style="display: flex; justify-content: flex-end; gap: 12px">
        <NButton @click="show = false">取消</NButton>
        <NButton type="primary" :loading="submitLoading" @click="submitForm">确定</NButton>
      </div>
    </NSpace>
  </NDrawer>
</template>

<style scoped>
.kline-chart {
  border-radius: 3px;
}
</style>
