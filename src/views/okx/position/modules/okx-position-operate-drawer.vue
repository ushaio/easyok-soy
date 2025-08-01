<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import {
  NButton,
  NCard,
  NDatePicker,
  NDrawer,
  NDrawerContent,
  NForm,
  NFormItem,
  NInput,
  NInputNumber,
  NSelect,
  NSpace
} from 'naive-ui';
import { fetchCreateExchangePosition, fetchUpdateExchangePosition } from '@/service/api/exchange/position';
import { useFormRules, useNaiveForm } from '@/hooks/common/form';
import { $t } from '@/locales';

defineOptions({
  name: 'ExchangePositionOperateDrawer'
});

interface Props {
  /** the type of operation */
  operateType: NaiveUI.TableOperateType;
  /** the edit row data */
  rowData?: Api.Exchange.Position | null;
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
    add: '新增持仓',
    edit: '编辑持仓'
  };
  return titles[props.operateType];
});

type Model = Api.Exchange.PositionOperateParams & {
  rowId?: string | number;
};

const model: Model = reactive(createDefaultModel());

function createDefaultModel(): Model {
  return {
    rowId: undefined,
    exchangeCode: '',
    userId: null,
    instType: '',
    marginMode: '',
    positionId: '',
    positionSide: '',
    positionAmount: null,
    positionCurrency: '',
    availablePosition: null,
    averagePrice: null,
    unsettledAveragePrice: null,
    unrealizedProfitLoss: null,
    unrealizedProfitLossRate: null,
    uplBasedOnLastPrice: null,
    uplRateBasedOnLastPrice: null,
    instId: '',
    leverage: null,
    liquidationPrice: null,
    markPrice: null,
    lastTradePrice: null,
    indexPrice: null,
    breakEvenPrice: null,
    initialMarginRequirement: null,
    marginBalance: null,
    marginRatio: null,
    maintenanceMargin: null,
    marginCurrency: '',
    liabilityAmount: null,
    liabilityCurrency: '',
    interestAccrued: null,
    tradeId: '',
    pendingCloseOrderLiability: null,
    positionNotionalUsd: null,
    adlSignalZone: '',
    spotInUseAmount: null,
    spotInUseCurrency: '',
    customSpotInUseAmount: null,
    maxSpotInUseAmount: null,
    realizedProfitLoss: null,
    settledProfitLoss: null,
    cumulativePnl: null,
    cumulativeFee: null,
    cumulativeFundingFee: null,
    liquidationPenalty: null,
    businessReferenceId: '',
    businessReferenceType: '',
    positionCreateTime: null,
    positionUpdateTime: null
  };
}

type RuleKey = Extract<keyof Model, 'exchangeCode' | 'instType' | 'instId'>;

const rules: Record<RuleKey, App.Global.FormRule> = {
  exchangeCode: createRequiredRule('交易所代码不能为空'),
  instType: createRequiredRule('产品类型不能为空'),
  instId: createRequiredRule('产品ID不能为空')
};

// 产品类型选项
const instTypeOptions = [
  { label: '币币杠杆', value: 'MARGIN' },
  { label: '永续合约', value: 'SWAP' },
  { label: '交割合约', value: 'FUTURES' },
  { label: '期权', value: 'OPTION' }
];

// 保证金模式选项
const marginModeOptions = [
  { label: '全仓', value: 'cross' },
  { label: '逐仓', value: 'isolated' }
];

// 持仓方向选项
const positionSideOptions = [
  { label: '多', value: 'long' },
  { label: '空', value: 'short' },
  { label: '买卖模式', value: 'net' }
];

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
      userId,
      instType,
      marginMode,
      positionId,
      positionSide,
      positionAmount,
      positionCurrency,
      availablePosition,
      averagePrice,
      unsettledAveragePrice,
      unrealizedProfitLoss,
      unrealizedProfitLossRate,
      uplBasedOnLastPrice,
      uplRateBasedOnLastPrice,
      instId,
      leverage,
      liquidationPrice,
      markPrice,
      lastTradePrice,
      indexPrice,
      breakEvenPrice,
      initialMarginRequirement,
      marginBalance,
      marginRatio,
      maintenanceMargin,
      marginCurrency,
      liabilityAmount,
      liabilityCurrency,
      interestAccrued,
      tradeId,
      pendingCloseOrderLiability,
      positionNotionalUsd,
      adlSignalZone,
      spotInUseAmount,
      spotInUseCurrency,
      customSpotInUseAmount,
      maxSpotInUseAmount,
      realizedProfitLoss,
      settledProfitLoss,
      cumulativePnl,
      cumulativeFee,
      cumulativeFundingFee,
      liquidationPenalty,
      businessReferenceId,
      businessReferenceType,
      positionCreateTime,
      positionUpdateTime
    } = model;
    const { error } = await fetchCreateExchangePosition({
      exchangeCode,
      userId,
      instType,
      marginMode,
      positionId,
      positionSide,
      positionAmount,
      positionCurrency,
      availablePosition,
      averagePrice,
      unsettledAveragePrice,
      unrealizedProfitLoss,
      unrealizedProfitLossRate,
      uplBasedOnLastPrice,
      uplRateBasedOnLastPrice,
      instId,
      leverage,
      liquidationPrice,
      markPrice,
      lastTradePrice,
      indexPrice,
      breakEvenPrice,
      initialMarginRequirement,
      marginBalance,
      marginRatio,
      maintenanceMargin,
      marginCurrency,
      liabilityAmount,
      liabilityCurrency,
      interestAccrued,
      tradeId,
      pendingCloseOrderLiability,
      positionNotionalUsd,
      adlSignalZone,
      spotInUseAmount,
      spotInUseCurrency,
      customSpotInUseAmount,
      maxSpotInUseAmount,
      realizedProfitLoss,
      settledProfitLoss,
      cumulativePnl,
      cumulativeFee,
      cumulativeFundingFee,
      liquidationPenalty,
      businessReferenceId,
      businessReferenceType,
      positionCreateTime,
      positionUpdateTime
    });
    if (error) return;
  }

  if (props.operateType === 'edit') {
    const {
      rowId,
      exchangeCode,
      userId,
      instType,
      marginMode,
      positionId,
      positionSide,
      positionAmount,
      positionCurrency,
      availablePosition,
      averagePrice,
      unsettledAveragePrice,
      unrealizedProfitLoss,
      unrealizedProfitLossRate,
      uplBasedOnLastPrice,
      uplRateBasedOnLastPrice,
      instId,
      leverage,
      liquidationPrice,
      markPrice,
      lastTradePrice,
      indexPrice,
      breakEvenPrice,
      initialMarginRequirement,
      marginBalance,
      marginRatio,
      maintenanceMargin,
      marginCurrency,
      liabilityAmount,
      liabilityCurrency,
      interestAccrued,
      tradeId,
      pendingCloseOrderLiability,
      positionNotionalUsd,
      adlSignalZone,
      spotInUseAmount,
      spotInUseCurrency,
      customSpotInUseAmount,
      maxSpotInUseAmount,
      realizedProfitLoss,
      settledProfitLoss,
      cumulativePnl,
      cumulativeFee,
      cumulativeFundingFee,
      liquidationPenalty,
      businessReferenceId,
      businessReferenceType,
      positionCreateTime,
      positionUpdateTime
    } = model;
    const { error } = await fetchUpdateExchangePosition({
      rowId,
      exchangeCode,
      userId,
      instType,
      marginMode,
      positionId,
      positionSide,
      positionAmount,
      positionCurrency,
      availablePosition,
      averagePrice,
      unsettledAveragePrice,
      unrealizedProfitLoss,
      unrealizedProfitLossRate,
      uplBasedOnLastPrice,
      uplRateBasedOnLastPrice,
      instId,
      leverage,
      liquidationPrice,
      markPrice,
      lastTradePrice,
      indexPrice,
      breakEvenPrice,
      initialMarginRequirement,
      marginBalance,
      marginRatio,
      maintenanceMargin,
      marginCurrency,
      liabilityAmount,
      liabilityCurrency,
      interestAccrued,
      tradeId,
      pendingCloseOrderLiability,
      positionNotionalUsd,
      adlSignalZone,
      spotInUseAmount,
      spotInUseCurrency,
      customSpotInUseAmount,
      maxSpotInUseAmount,
      realizedProfitLoss,
      settledProfitLoss,
      cumulativePnl,
      cumulativeFee,
      cumulativeFundingFee,
      liquidationPenalty,
      businessReferenceId,
      businessReferenceType,
      positionCreateTime,
      positionUpdateTime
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
        <NFormItem label="交易所代码" path="exchangeCode">
          <NInput v-model:value="model.exchangeCode" />
        </NFormItem>
        <NFormItem label="产品类型" path="instType">
          <NSelect v-model:value="model.instType" :options="instTypeOptions" placeholder="请选择产品类型" />
        </NFormItem>
        <NFormItem label="保证金模式" path="marginMode">
          <NSelect v-model:value="model.marginMode" :options="marginModeOptions" placeholder="请选择保证金模式" />
        </NFormItem>
        <NFormItem label="持仓ID" path="positionId">
          <NInput v-model:value="model.positionId" />
        </NFormItem>
        <NFormItem label="持仓方向" path="positionSide">
          <NSelect v-model:value="model.positionSide" :options="positionSideOptions" placeholder="请选择持仓方向" />
        </NFormItem>
        <NFormItem label="持仓数量" path="positionAmount">
          <NInputNumber v-model:value="model.positionAmount" />
        </NFormItem>
        <NFormItem label="仓位币种" path="positionCurrency">
          <NInput v-model:value="model.positionCurrency" />
        </NFormItem>
        <NFormItem label="可平数量" path="availablePosition">
          <NInputNumber v-model:value="model.availablePosition" />
        </NFormItem>
        <NFormItem label="开仓均价" path="averagePrice">
          <NInputNumber v-model:value="model.averagePrice" />
        </NFormItem>
        <NFormItem label="未结算均价" path="unsettledAveragePrice">
          <NInputNumber v-model:value="model.unsettledAveragePrice" />
        </NFormItem>
        <NFormItem label="未实现盈亏" path="unrealizedProfitLoss">
          <NInputNumber v-model:value="model.unrealizedProfitLoss" />
        </NFormItem>
        <NFormItem label="未实现盈亏率" path="unrealizedProfitLossRate">
          <NInputNumber v-model:value="model.unrealizedProfitLossRate" />
        </NFormItem>
        <NFormItem label="最新价格未实现收益" path="uplBasedOnLastPrice">
          <NInputNumber v-model:value="model.uplBasedOnLastPrice" />
        </NFormItem>
        <NFormItem label="最新价格未实现收益率" path="uplRateBasedOnLastPrice">
          <NInputNumber v-model:value="model.uplRateBasedOnLastPrice" />
        </NFormItem>
        <NFormItem label="产品ID" path="instId">
          <NInput v-model:value="model.instId" placeholder="请输入产品ID，如 BTC-USDT-SWAP" />
        </NFormItem>
        <NFormItem label="杠杆倍数" path="leverage">
          <NInputNumber v-model:value="model.leverage" />
        </NFormItem>
        <NFormItem label="强平价" path="liquidationPrice">
          <NInputNumber v-model:value="model.liquidationPrice" />
        </NFormItem>
        <NFormItem label="标记价格" path="markPrice">
          <NInputNumber v-model:value="model.markPrice" />
        </NFormItem>
        <NFormItem label="成交价" path="lastTradePrice">
          <NInputNumber v-model:value="model.lastTradePrice" />
        </NFormItem>
        <NFormItem label="指数价格" path="indexPrice">
          <NInputNumber v-model:value="model.indexPrice" />
        </NFormItem>
        <NFormItem label="盈亏平衡价" path="breakEvenPrice">
          <NInputNumber v-model:value="model.breakEvenPrice" />
        </NFormItem>
        <NFormItem label="初始保证金" path="initialMarginRequirement">
          <NInputNumber v-model:value="model.initialMarginRequirement" />
        </NFormItem>
        <NFormItem label="保证金余额" path="marginBalance">
          <NInputNumber v-model:value="model.marginBalance" />
        </NFormItem>
        <NFormItem label="保证金率" path="marginRatio">
          <NInputNumber v-model:value="model.marginRatio" />
        </NFormItem>
        <NFormItem label="维持保证金" path="maintenanceMargin">
          <NInputNumber v-model:value="model.maintenanceMargin" />
        </NFormItem>
        <NFormItem label="保证金币种" path="marginCurrency">
          <NInput v-model:value="model.marginCurrency" />
        </NFormItem>
        <NFormItem label="负债额" path="liabilityAmount">
          <NInputNumber v-model:value="model.liabilityAmount" />
        </NFormItem>
        <NFormItem label="负债币种" path="liabilityCurrency">
          <NInput v-model:value="model.liabilityCurrency" />
        </NFormItem>
        <NFormItem label="未扣利息" path="interestAccrued">
          <NInputNumber v-model:value="model.interestAccrued" />
        </NFormItem>
        <NFormItem label="最新成交ID" path="tradeId">
          <NInput v-model:value="model.tradeId" />
        </NFormItem>
        <NFormItem label="挂单平仓量" path="pendingCloseOrderLiability">
          <NInputNumber v-model:value="model.pendingCloseOrderLiability" />
        </NFormItem>
        <NFormItem label="美金持仓值" path="positionNotionalUsd">
          <NInputNumber v-model:value="model.positionNotionalUsd" />
        </NFormItem>
        <NFormItem label="ADL等级" path="adlSignalZone">
          <NInput v-model:value="model.adlSignalZone" />
        </NFormItem>
        <NFormItem label="现货占用量" path="spotInUseAmount">
          <NInputNumber v-model:value="model.spotInUseAmount" />
        </NFormItem>
        <NFormItem label="现货对冲占用币种" path="spotInUseCurrency">
          <NInput v-model:value="model.spotInUseCurrency" />
        </NFormItem>
        <NFormItem label="用户自定义现货占用数量" path="customSpotInUseAmount">
          <NInputNumber v-model:value="model.customSpotInUseAmount" />
        </NFormItem>
        <NFormItem label="最大现货占用量" path="maxSpotInUseAmount">
          <NInputNumber v-model:value="model.maxSpotInUseAmount" />
        </NFormItem>
        <NFormItem label="已实现收益" path="realizedProfitLoss">
          <NInputNumber v-model:value="model.realizedProfitLoss" />
        </NFormItem>
        <NFormItem label="已结算收益" path="settledProfitLoss">
          <NInputNumber v-model:value="model.settledProfitLoss" />
        </NFormItem>
        <NFormItem label="平仓订单累计收益额" path="cumulativePnl">
          <NInputNumber v-model:value="model.cumulativePnl" />
        </NFormItem>
        <NFormItem label="累计手续费金额" path="cumulativeFee">
          <NInputNumber v-model:value="model.cumulativeFee" />
        </NFormItem>
        <NFormItem label="累计资金费用" path="cumulativeFundingFee">
          <NInputNumber v-model:value="model.cumulativeFundingFee" />
        </NFormItem>
        <NFormItem label="累计爆仓罚金" path="liquidationPenalty">
          <NInputNumber v-model:value="model.liquidationPenalty" />
        </NFormItem>
        <NFormItem label="外部业务ID" path="businessReferenceId">
          <NInput v-model:value="model.businessReferenceId" />
        </NFormItem>
        <NFormItem label="外部业务类型" path="businessReferenceType">
          <NInput v-model:value="model.businessReferenceType" />
        </NFormItem>
        <NFormItem label="持仓创建时间" path="positionCreateTime">
          <NDatePicker
            v-model:formatted-value="model.positionCreateTime"
            type="datetime"
            value-format="yyyy-MM-dd HH:mm:ss"
            clearable
          />
        </NFormItem>
        <NFormItem label="最近一次持仓更新时间" path="positionUpdateTime">
          <NDatePicker
            v-model:formatted-value="model.positionUpdateTime"
            type="datetime"
            value-format="yyyy-MM-dd HH:mm:ss"
            clearable
          />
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
