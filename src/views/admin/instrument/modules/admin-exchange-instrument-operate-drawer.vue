<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import {
  fetchCreateAdminExchangeInstrument,
  fetchUpdateAdminExchangeInstrument
} from '@/service/api/admin/admin-exchange-instrument';
import { useFormRules, useNaiveForm } from '@/hooks/common/form';
import { $t } from '@/locales';

defineOptions({
  name: 'AdminExchangeInstrumentOperateDrawer'
});

interface Props {
  /** the type of operation */
  operateType: NaiveUI.TableOperateType;
  /** the edit row data */
  rowData?: Api.Admin.AdminExchangeInstrument | null;
}

const props = defineProps<Props>();

interface Emits {
  (e: 'submitted'): void;
}

const emit = defineEmits<Emits>();

const visible = defineModel<boolean>('visible', {
  default: false
});

const { formRef, validate, restoreValidation } = useNaiveForm();
const { createRequiredRule } = useFormRules();

const title = computed(() => {
  const titles: Record<NaiveUI.TableOperateType, string> = {
    add: '新增交易品种维护',
    edit: '编辑交易品种维护'
  };
  return titles[props.operateType];
});

type Model = Api.Admin.AdminExchangeInstrumentOperateParams;

const model: Model = reactive(createDefaultModel());

function createDefaultModel(): Model {
  return {
    exchangeCode: '',
    instType: '',
    instId: '',
    underlying: '',
    instFamily: '',
    baseCurrency: '',
    quoteCurrency: '',
    settlementCurrency: '',
    contractValue: '',
    contractMultiplier: '',
    contractValueCurrency: '',
    optionType: '',
    strikePrice: null,
    listTime: '',
    auctionEndTime: '',
    expireTime: '',
    leverage: '',
    tickSize: null,
    lotSize: null,
    minSize: null,
    contractType: '',
    alias: '',
    state: '',
    ruleType: '',
    maxLimitSize: null,
    maxMarketSize: null,
    maxLimitAmount: null,
    maxMarketAmount: null,
    maxTwapSize: null,
    maxIcebergSize: null,
    maxTriggerSize: null,
    maxStopSize: null,
    futureSettlement: null
  };
}

type RuleKey = Extract<keyof Model, 'rowId' | 'exchangeCode'>;

const rules: Record<RuleKey, App.Global.FormRule> = {
  rowId: createRequiredRule('主键不能为空'),
  exchangeCode: createRequiredRule('交易所编码不能为空')
};

function handleUpdateModelWhenEdit() {
  if (props.operateType === 'add') {
    Object.assign(model, createDefaultModel());
    return;
  }

  if (props.operateType === 'edit' && props.rowData) {
    Object.assign(model, props.rowData);
  }
}

function closeDrawer() {
  visible.value = false;
}

async function handleSubmit() {
  await validate();

  // request
  if (props.operateType === 'add') {
    const {
      exchangeCode,
      instType,
      instId,
      underlying,
      instFamily,
      baseCurrency,
      quoteCurrency,
      settlementCurrency,
      contractValue,
      contractMultiplier,
      contractValueCurrency,
      optionType,
      strikePrice,
      listTime,
      auctionEndTime,
      expireTime,
      leverage,
      tickSize,
      lotSize,
      minSize,
      contractType,
      alias,
      state,
      ruleType,
      maxLimitSize,
      maxMarketSize,
      maxLimitAmount,
      maxMarketAmount,
      maxTwapSize,
      maxIcebergSize,
      maxTriggerSize,
      maxStopSize,
      futureSettlement
    } = model;
    const { error } = await fetchCreateAdminExchangeInstrument({
      exchangeCode,
      instType,
      instId,
      underlying,
      instFamily,
      baseCurrency,
      quoteCurrency,
      settlementCurrency,
      contractValue,
      contractMultiplier,
      contractValueCurrency,
      optionType,
      strikePrice,
      listTime,
      auctionEndTime,
      expireTime,
      leverage,
      tickSize,
      lotSize,
      minSize,
      contractType,
      alias,
      state,
      ruleType,
      maxLimitSize,
      maxMarketSize,
      maxLimitAmount,
      maxMarketAmount,
      maxTwapSize,
      maxIcebergSize,
      maxTriggerSize,
      maxStopSize,
      futureSettlement
    });
    if (error) return;
  }

  if (props.operateType === 'edit') {
    const {
      rowId,
      exchangeCode,
      instType,
      instId,
      underlying,
      instFamily,
      baseCurrency,
      quoteCurrency,
      settlementCurrency,
      contractValue,
      contractMultiplier,
      contractValueCurrency,
      optionType,
      strikePrice,
      listTime,
      auctionEndTime,
      expireTime,
      leverage,
      tickSize,
      lotSize,
      minSize,
      contractType,
      alias,
      state,
      ruleType,
      maxLimitSize,
      maxMarketSize,
      maxLimitAmount,
      maxMarketAmount,
      maxTwapSize,
      maxIcebergSize,
      maxTriggerSize,
      maxStopSize,
      futureSettlement
    } = model;
    const { error } = await fetchUpdateAdminExchangeInstrument({
      rowId,
      exchangeCode,
      instType,
      instId,
      underlying,
      instFamily,
      baseCurrency,
      quoteCurrency,
      settlementCurrency,
      contractValue,
      contractMultiplier,
      contractValueCurrency,
      optionType,
      strikePrice,
      listTime,
      auctionEndTime,
      expireTime,
      leverage,
      tickSize,
      lotSize,
      minSize,
      contractType,
      alias,
      state,
      ruleType,
      maxLimitSize,
      maxMarketSize,
      maxLimitAmount,
      maxMarketAmount,
      maxTwapSize,
      maxIcebergSize,
      maxTriggerSize,
      maxStopSize,
      futureSettlement
    });
    if (error) return;
  }

  window.$message?.success($t('common.updateSuccess'));
  closeDrawer();
  emit('submitted');
}

watch(visible, () => {
  if (visible.value) {
    handleUpdateModelWhenEdit();
    restoreValidation();
  }
});
</script>

<template>
  <NDrawer v-model:show="visible" :title="title" display-directive="show" :width="800" class="max-w-90%">
    <NDrawerContent :title="title" :native-scrollbar="false" closable>
      <NForm ref="formRef" :model="model" :rules="rules">
        <NFormItem label="交易所编码" path="exchangeCode">
          <NInput v-model:value="model.exchangeCode" placeholder="请输入交易所编码" />
        </NFormItem>
        <NFormItem label="产品类型" path="instType">
          <NInput v-model:value="model.instType" placeholder="请输入产品类型" />
        </NFormItem>
        <NFormItem label="产品ID，如 BTC-USDT" path="instId">
          <NInput v-model:value="model.instId" placeholder="请输入产品ID，如 BTC-USDT" />
        </NFormItem>
        <NFormItem label="标的指数，如 BTC-USD，仅适用于杠杆/交割/永续/期权" path="underlying">
          <NInput
            v-model:value="model.underlying"
            placeholder="请输入标的指数，如 BTC-USD，仅适用于杠杆/交割/永续/期权"
          />
        </NFormItem>
        <NFormItem label="交易品种，如 BTC-USD，仅适用于杠杆/交割/永续/期权" path="instFamily">
          <NInput
            v-model:value="model.instFamily"
            placeholder="请输入交易品种，如 BTC-USD，仅适用于杠杆/交割/永续/期权"
          />
        </NFormItem>
        <NFormItem label="交易货币币种，如 BTC-USDT 中的 BTC，仅适用于币币/币币杠杆" path="baseCurrency">
          <NInput
            v-model:value="model.baseCurrency"
            placeholder="请输入交易货币币种，如 BTC-USDT 中的 BTC，仅适用于币币/币币杠杆"
          />
        </NFormItem>
        <NFormItem label="计价货币币种，如 BTC-USDT 中的 USDT，仅适用于币币/币币杠杆" path="quoteCurrency">
          <NInput
            v-model:value="model.quoteCurrency"
            placeholder="请输入计价货币币种，如 BTC-USDT 中的 USDT，仅适用于币币/币币杠杆"
          />
        </NFormItem>
        <NFormItem label="盈亏结算和保证金币种，如 BTC，仅适用于交割/永续/期权" path="settlementCurrency">
          <NInput
            v-model:value="model.settlementCurrency"
            placeholder="请输入盈亏结算和保证金币种，如 BTC，仅适用于交割/永续/期权"
          />
        </NFormItem>
        <NFormItem label="合约面值，仅适用于交割/永续/期权" path="contractValue">
          <NInput v-model:value="model.contractValue" placeholder="请输入合约面值，仅适用于交割/永续/期权" />
        </NFormItem>
        <NFormItem label="合约乘数，仅适用于交割/永续/期权" path="contractMultiplier">
          <NInput v-model:value="model.contractMultiplier" placeholder="请输入合约乘数，仅适用于交割/永续/期权" />
        </NFormItem>
        <NFormItem label="合约面值计价币种，仅适用于交割/永续/期权" path="contractValueCurrency">
          <NInput
            v-model:value="model.contractValueCurrency"
            placeholder="请输入合约面值计价币种，仅适用于交割/永续/期权"
          />
        </NFormItem>
        <NFormItem label="期权类型，C或P，仅适用于期权" path="optionType">
          <NInput v-model:value="model.optionType" placeholder="请输入期权类型，C或P，仅适用于期权" />
        </NFormItem>
        <NFormItem label="行权价格，仅适用于期权" path="strikePrice">
          <NInput v-model:value="model.strikePrice" placeholder="请输入行权价格，仅适用于期权" />
        </NFormItem>
        <NFormItem label="上线时间，Unix时间戳的毫秒数格式" path="listTime">
          <NInput v-model:value="model.listTime" placeholder="请输入上线时间，Unix时间戳的毫秒数格式" />
        </NFormItem>
        <NFormItem label="集合竞价结束时间，Unix时间戳的毫秒数格式" path="auctionEndTime">
          <NInput v-model:value="model.auctionEndTime" placeholder="请输入集合竞价结束时间，Unix时间戳的毫秒数格式" />
        </NFormItem>
        <NFormItem label="产品下线时间" path="expireTime">
          <NInput v-model:value="model.expireTime" placeholder="请输入产品下线时间" />
        </NFormItem>
        <NFormItem label="该产品支持的最大杠杆倍数，不适用于币币、期权" path="leverage">
          <NInput v-model:value="model.leverage" placeholder="请输入该产品支持的最大杠杆倍数，不适用于币币、期权" />
        </NFormItem>
        <NFormItem label="下单价格精度" path="tickSize">
          <NInput v-model:value="model.tickSize" placeholder="请输入下单价格精度" />
        </NFormItem>
        <NFormItem label="下单数量精度" path="lotSize">
          <NInput v-model:value="model.lotSize" placeholder="请输入下单数量精度" />
        </NFormItem>
        <NFormItem label="最小下单数量" path="minSize">
          <NInput v-model:value="model.minSize" placeholder="请输入最小下单数量" />
        </NFormItem>
        <NFormItem label="合约类型，linear: 正向合约，inverse: 反向合约" path="contractType">
          <NInput
            v-model:value="model.contractType"
            placeholder="请输入合约类型，linear: 正向合约，inverse: 反向合约"
          />
        </NFormItem>
        <NFormItem label="合约日期别名" path="alias">
          <NInput v-model:value="model.alias" placeholder="请输入合约日期别名" />
        </NFormItem>
        <NFormItem label="产品状态" path="state">
          <NInput v-model:value="model.state" placeholder="请输入产品状态" />
        </NFormItem>
        <NFormItem label="交易规则类型" path="ruleType">
          <NInput v-model:value="model.ruleType" placeholder="请输入交易规则类型" />
        </NFormItem>
        <NFormItem label="限价单的单笔最大委托数量" path="maxLimitSize">
          <NInput v-model:value="model.maxLimitSize" placeholder="请输入限价单的单笔最大委托数量" />
        </NFormItem>
        <NFormItem label="市价单的单笔最大委托数量" path="maxMarketSize">
          <NInput v-model:value="model.maxMarketSize" placeholder="请输入市价单的单笔最大委托数量" />
        </NFormItem>
        <NFormItem label="限价单的单笔最大美元价值" path="maxLimitAmount">
          <NInput v-model:value="model.maxLimitAmount" placeholder="请输入限价单的单笔最大美元价值" />
        </NFormItem>
        <NFormItem label="市价单的单笔最大美元价值" path="maxMarketAmount">
          <NInput v-model:value="model.maxMarketAmount" placeholder="请输入市价单的单笔最大美元价值" />
        </NFormItem>
        <NFormItem label="时间加权单的单笔最大委托数量" path="maxTwapSize">
          <NInput v-model:value="model.maxTwapSize" placeholder="请输入时间加权单的单笔最大委托数量" />
        </NFormItem>
        <NFormItem label="冰山委托的单笔最大委托数量" path="maxIcebergSize">
          <NInput v-model:value="model.maxIcebergSize" placeholder="请输入冰山委托的单笔最大委托数量" />
        </NFormItem>
        <NFormItem label="计划委托的单笔最大委托数量" path="maxTriggerSize">
          <NInput v-model:value="model.maxTriggerSize" placeholder="请输入计划委托的单笔最大委托数量" />
        </NFormItem>
        <NFormItem label="止盈止损市价委托的单笔最大委托数量" path="maxStopSize">
          <NInput v-model:value="model.maxStopSize" placeholder="请输入止盈止损市价委托的单笔最大委托数量" />
        </NFormItem>
        <NFormItem label="交割合约是否支持每日结算" path="futureSettlement">
          <NInput v-model:value="model.futureSettlement" placeholder="请输入交割合约是否支持每日结算" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace :size="16">
          <NButton @click="closeDrawer">{{ $t('common.cancel') }}</NButton>
          <NButton type="primary" @click="handleSubmit">{{ $t('common.confirm') }}</NButton>
        </NSpace>
      </template>
    </NDrawerContent>
  </NDrawer>
</template>

<style scoped></style>
