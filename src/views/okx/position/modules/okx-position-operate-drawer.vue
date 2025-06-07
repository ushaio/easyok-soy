<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import { fetchCreateExchangePosition, fetchUpdateExchangePosition } from '@/service/api/exchange/position';
import { useFormRules, useNaiveForm } from '@/hooks/common/form';
import { $t } from '@/locales';

defineOptions({
  name: 'OkxPositionOperateDrawer'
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

type Model = Api.Exchange.PositionOperateParams;

const model: Model = reactive(createDefaultModel());

function createDefaultModel(): Model {
  return {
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
    instrumentId: '',
    leverage: null,
    liquidationPrice: null,
    markPrice: null,
    lastTradePrice: null,
    indexPrice: null,
    usdMarketPrice: null,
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
    optionMarketValue: null,
    pendingCloseOrderLiability: null,
    positionNotionalUsd: null,
    adlSignalZone: '',
    deltaBs: '',
    gammaBs: '',
    thetaBs: '',
    vegaBs: '',
    deltaPa: '',
    gammaPa: '',
    thetaPa: '',
    vegaPa: '',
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
    positionUpdateTime: null,
  };
}

type RuleKey = Extract<
  keyof Model,
  | 'rowId'
>;

const rules: Record<RuleKey, App.Global.FormRule> = {
  rowId: createRequiredRule('主键ID不能为空'),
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
    const { exchangeCode, userId, instType, marginMode, positionId, positionSide, positionAmount, positionCurrency, availablePosition, averagePrice, unsettledAveragePrice, unrealizedProfitLoss, unrealizedProfitLossRate, uplBasedOnLastPrice, uplRateBasedOnLastPrice, instrumentId, leverage, liquidationPrice, markPrice, lastTradePrice, indexPrice, usdMarketPrice, breakEvenPrice, initialMarginRequirement, marginBalance, marginRatio, maintenanceMargin, marginCurrency, liabilityAmount, liabilityCurrency, interestAccrued, tradeId, optionMarketValue, pendingCloseOrderLiability, positionNotionalUsd, adlSignalZone, deltaBs, gammaBs, thetaBs, vegaBs, deltaPa, gammaPa, thetaPa, vegaPa, spotInUseAmount, spotInUseCurrency, customSpotInUseAmount, maxSpotInUseAmount, realizedProfitLoss, settledProfitLoss, cumulativePnl, cumulativeFee, cumulativeFundingFee, liquidationPenalty, businessReferenceId, businessReferenceType, positionCreateTime, positionUpdateTime, } = model;
    const { error } = await fetchCreateExchangePosition({ exchangeCode, userId, instType, marginMode, positionId, positionSide, positionAmount, positionCurrency, availablePosition, averagePrice, unsettledAveragePrice, unrealizedProfitLoss, unrealizedProfitLossRate, uplBasedOnLastPrice, uplRateBasedOnLastPrice, instrumentId, leverage, liquidationPrice, markPrice, lastTradePrice, indexPrice, usdMarketPrice, breakEvenPrice, initialMarginRequirement, marginBalance, marginRatio, maintenanceMargin, marginCurrency, liabilityAmount, liabilityCurrency, interestAccrued, tradeId, optionMarketValue, pendingCloseOrderLiability, positionNotionalUsd, adlSignalZone, deltaBs, gammaBs, thetaBs, vegaBs, deltaPa, gammaPa, thetaPa, vegaPa, spotInUseAmount, spotInUseCurrency, customSpotInUseAmount, maxSpotInUseAmount, realizedProfitLoss, settledProfitLoss, cumulativePnl, cumulativeFee, cumulativeFundingFee, liquidationPenalty, businessReferenceId, businessReferenceType, positionCreateTime, positionUpdateTime, });
    if (error) return;
  }

  if (props.operateType === 'edit') {
    const { rowId, exchangeCode, userId, instType, marginMode, positionId, positionSide, positionAmount, positionCurrency, availablePosition, averagePrice, unsettledAveragePrice, unrealizedProfitLoss, unrealizedProfitLossRate, uplBasedOnLastPrice, uplRateBasedOnLastPrice, instrumentId, leverage, liquidationPrice, markPrice, lastTradePrice, indexPrice, usdMarketPrice, breakEvenPrice, initialMarginRequirement, marginBalance, marginRatio, maintenanceMargin, marginCurrency, liabilityAmount, liabilityCurrency, interestAccrued, tradeId, optionMarketValue, pendingCloseOrderLiability, positionNotionalUsd, adlSignalZone, deltaBs, gammaBs, thetaBs, vegaBs, deltaPa, gammaPa, thetaPa, vegaPa, spotInUseAmount, spotInUseCurrency, customSpotInUseAmount, maxSpotInUseAmount, realizedProfitLoss, settledProfitLoss, cumulativePnl, cumulativeFee, cumulativeFundingFee, liquidationPenalty, businessReferenceId, businessReferenceType, positionCreateTime, positionUpdateTime, } = model;
    const { error } = await fetchUpdateExchangePosition({ rowId, exchangeCode, userId, instType, marginMode, positionId, positionSide, positionAmount, positionCurrency, availablePosition, averagePrice, unsettledAveragePrice, unrealizedProfitLoss, unrealizedProfitLossRate, uplBasedOnLastPrice, uplRateBasedOnLastPrice, instrumentId, leverage, liquidationPrice, markPrice, lastTradePrice, indexPrice, usdMarketPrice, breakEvenPrice, initialMarginRequirement, marginBalance, marginRatio, maintenanceMargin, marginCurrency, liabilityAmount, liabilityCurrency, interestAccrued, tradeId, optionMarketValue, pendingCloseOrderLiability, positionNotionalUsd, adlSignalZone, deltaBs, gammaBs, thetaBs, vegaBs, deltaPa, gammaPa, thetaPa, vegaPa, spotInUseAmount, spotInUseCurrency, customSpotInUseAmount, maxSpotInUseAmount, realizedProfitLoss, settledProfitLoss, cumulativePnl, cumulativeFee, cumulativeFundingFee, liquidationPenalty, businessReferenceId, businessReferenceType, positionCreateTime, positionUpdateTime, });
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
          <NInput v-model:value="model.exchangeCode" placeholder="请输入交易所代码" />
        </NFormItem>
        <NFormItem label="用户ID" path="userId">
          <NInput v-model:value="model.userId" placeholder="请输入用户ID" />
        </NFormItem>
        <NFormItem label="产品类型 MARGIN(币币杠杆)/SWAP(永续合约)/FUTURES(交割合约)/OPTION(期权)" path="instType">
          <NInput v-model:value="model.instType"
            placeholder="请输入产品类型 MARGIN(币币杠杆)/SWAP(永续合约)/FUTURES(交割合约)/OPTION(期权)" />
        </NFormItem>
        <NFormItem label="保证金模式 cross(全仓)/isolated(逐仓)" path="marginMode">
          <NInput v-model:value="model.marginMode" placeholder="请输入保证金模式 cross(全仓)/isolated(逐仓)" />
        </NFormItem>
        <NFormItem label="持仓ID" path="positionId">
          <NInput v-model:value="model.positionId" placeholder="请输入持仓ID" />
        </NFormItem>
        <NFormItem label="持仓方向 long(开多)/short(开空)/net(买卖模式)" path="positionSide">
          <NInput v-model:value="model.positionSide" placeholder="请输入持仓方向 long(开多)/short(开空)/net(买卖模式)" />
        </NFormItem>
        <NFormItem label="持仓数量，逐仓自主划转模式下，转入保证金后会产生pos为0的仓位" path="positionAmount">
          <NInput v-model:value="model.positionAmount" placeholder="请输入持仓数量，逐仓自主划转模式下，转入保证金后会产生pos为0的仓位" />
        </NFormItem>
        <NFormItem label="仓位资产币种，仅适用于币币杠杆仓位" path="positionCurrency">
          <NInput v-model:value="model.positionCurrency" placeholder="请输入仓位资产币种，仅适用于币币杠杆仓位" />
        </NFormItem>
        <NFormItem label="可平仓数量，适用于币币杠杆、期权" path="availablePosition">
          <NInput v-model:value="model.availablePosition" placeholder="请输入可平仓数量，适用于币币杠杆、期权" />
        </NFormItem>
        <NFormItem label="开仓均价，会随结算周期变化" path="averagePrice">
          <NInput v-model:value="model.averagePrice" placeholder="请输入开仓均价，会随结算周期变化" />
        </NFormItem>
        <NFormItem label="未结算均价，不受结算影响的加权开仓价格" path="unsettledAveragePrice">
          <NInput v-model:value="model.unsettledAveragePrice" placeholder="请输入未结算均价，不受结算影响的加权开仓价格" />
        </NFormItem>
        <NFormItem label="未实现收益（以标记价格计算）" path="unrealizedProfitLoss">
          <NInput v-model:value="model.unrealizedProfitLoss" placeholder="请输入未实现收益（以标记价格计算）" />
        </NFormItem>
        <NFormItem label="未实现收益率（以标记价格计算）" path="unrealizedProfitLossRate">
          <NInput v-model:value="model.unrealizedProfitLossRate" placeholder="请输入未实现收益率（以标记价格计算）" />
        </NFormItem>
        <NFormItem label="以最新成交价格计算的未实现收益，主要做展示使用" path="uplBasedOnLastPrice">
          <NInput v-model:value="model.uplBasedOnLastPrice" placeholder="请输入以最新成交价格计算的未实现收益，主要做展示使用" />
        </NFormItem>
        <NFormItem label="以最新成交价格计算的未实现收益率" path="uplRateBasedOnLastPrice">
          <NInput v-model:value="model.uplRateBasedOnLastPrice" placeholder="请输入以最新成交价格计算的未实现收益率" />
        </NFormItem>
        <NFormItem label="产品ID，如 BTC-USDT-SWAP" path="instrumentId">
          <NInput v-model:value="model.instrumentId" placeholder="请输入产品ID，如 BTC-USDT-SWAP" />
        </NFormItem>
        <NFormItem label="杠杆倍数，不适用于期权以及组合保证金模式下的全仓仓位" path="leverage">
          <NInput v-model:value="model.leverage" placeholder="请输入杠杆倍数，不适用于期权以及组合保证金模式下的全仓仓位" />
        </NFormItem>
        <NFormItem label="预估强平价，不适用于期权" path="liquidationPrice">
          <NInput v-model:value="model.liquidationPrice" placeholder="请输入预估强平价，不适用于期权" />
        </NFormItem>
        <NFormItem label="最新标记价格" path="markPrice">
          <NInput v-model:value="model.markPrice" placeholder="请输入最新标记价格" />
        </NFormItem>
        <NFormItem label="最新成交价" path="lastTradePrice">
          <NInput v-model:value="model.lastTradePrice" placeholder="请输入最新成交价" />
        </NFormItem>
        <NFormItem label="最新指数价格" path="indexPrice">
          <NInput v-model:value="model.indexPrice" placeholder="请输入最新指数价格" />
        </NFormItem>
        <NFormItem label="保证金币种的市场最新美金价格，仅适用于期权" path="usdMarketPrice">
          <NInput v-model:value="model.usdMarketPrice" placeholder="请输入保证金币种的市场最新美金价格，仅适用于期权" />
        </NFormItem>
        <NFormItem label="盈亏平衡价" path="breakEvenPrice">
          <NInput v-model:value="model.breakEvenPrice" placeholder="请输入盈亏平衡价" />
        </NFormItem>
        <NFormItem label="初始保证金，仅适用于全仓" path="initialMarginRequirement">
          <NInput v-model:value="model.initialMarginRequirement" placeholder="请输入初始保证金，仅适用于全仓" />
        </NFormItem>
        <NFormItem label="保证金余额，可增减，仅适用于逐仓" path="marginBalance">
          <NInput v-model:value="model.marginBalance" placeholder="请输入保证金余额，可增减，仅适用于逐仓" />
        </NFormItem>
        <NFormItem label="保证金率" path="marginRatio">
          <NInput v-model:value="model.marginRatio" placeholder="请输入保证金率" />
        </NFormItem>
        <NFormItem label="维持保证金" path="maintenanceMargin">
          <NInput v-model:value="model.maintenanceMargin" placeholder="请输入维持保证金" />
        </NFormItem>
        <NFormItem label="占用保证金的币种" path="marginCurrency">
          <NInput v-model:value="model.marginCurrency" placeholder="请输入占用保证金的币种" />
        </NFormItem>
        <NFormItem label="负债额，仅适用于币币杠杆" path="liabilityAmount">
          <NInput v-model:value="model.liabilityAmount" placeholder="请输入负债额，仅适用于币币杠杆" />
        </NFormItem>
        <NFormItem label="负债币种，仅适用于币币杠杆" path="liabilityCurrency">
          <NInput v-model:value="model.liabilityCurrency" placeholder="请输入负债币种，仅适用于币币杠杆" />
        </NFormItem>
        <NFormItem label="利息，已经生成的未扣利息" path="interestAccrued">
          <NInput v-model:value="model.interestAccrued" placeholder="请输入利息，已经生成的未扣利息" />
        </NFormItem>
        <NFormItem label="最新成交ID" path="tradeId">
          <NInput v-model:value="model.tradeId" placeholder="请输入最新成交ID" />
        </NFormItem>
        <NFormItem label="期权市值，仅适用于期权" path="optionMarketValue">
          <NInput v-model:value="model.optionMarketValue" placeholder="请输入期权市值，仅适用于期权" />
        </NFormItem>
        <NFormItem label="逐仓杠杆负债对应平仓挂单的数量" path="pendingCloseOrderLiability">
          <NInput v-model:value="model.pendingCloseOrderLiability" placeholder="请输入逐仓杠杆负债对应平仓挂单的数量" />
        </NFormItem>
        <NFormItem label="以美金价值为单位的持仓数量" path="positionNotionalUsd">
          <NInput v-model:value="model.positionNotionalUsd" placeholder="请输入以美金价值为单位的持仓数量" />
        </NFormItem>
        <NFormItem label="ADL信号区，分为5档，从1到5，数字越小代表adl强度越弱" path="adlSignalZone">
          <NInput v-model:value="model.adlSignalZone" placeholder="请输入ADL信号区，分为5档，从1到5，数字越小代表adl强度越弱" />
        </NFormItem>
        <NFormItem label="美金本位持仓仓位delta，仅适用于期权" path="deltaBs">
          <NInput v-model:value="model.deltaBs" placeholder="请输入美金本位持仓仓位delta，仅适用于期权" />
        </NFormItem>
        <NFormItem label="美金本位持仓仓位gamma，仅适用于期权" path="gammaBs">
          <NInput v-model:value="model.gammaBs" placeholder="请输入美金本位持仓仓位gamma，仅适用于期权" />
        </NFormItem>
        <NFormItem label="美金本位持仓仓位theta，仅适用于期权" path="thetaBs">
          <NInput v-model:value="model.thetaBs" placeholder="请输入美金本位持仓仓位theta，仅适用于期权" />
        </NFormItem>
        <NFormItem label="美金本位持仓仓位vega，仅适用于期权" path="vegaBs">
          <NInput v-model:value="model.vegaBs" placeholder="请输入美金本位持仓仓位vega，仅适用于期权" />
        </NFormItem>
        <NFormItem label="币本位持仓仓位delta，仅适用于期权" path="deltaPa">
          <NInput v-model:value="model.deltaPa" placeholder="请输入币本位持仓仓位delta，仅适用于期权" />
        </NFormItem>
        <NFormItem label="币本位持仓仓位gamma，仅适用于期权" path="gammaPa">
          <NInput v-model:value="model.gammaPa" placeholder="请输入币本位持仓仓位gamma，仅适用于期权" />
        </NFormItem>
        <NFormItem label="币本位持仓仓位theta，仅适用于期权" path="thetaPa">
          <NInput v-model:value="model.thetaPa" placeholder="请输入币本位持仓仓位theta，仅适用于期权" />
        </NFormItem>
        <NFormItem label="币本位持仓仓位vega，仅适用于期权" path="vegaPa">
          <NInput v-model:value="model.vegaPa" placeholder="请输入币本位持仓仓位vega，仅适用于期权" />
        </NFormItem>
        <NFormItem label="现货对冲占用数量，适用于组合保证金模式" path="spotInUseAmount">
          <NInput v-model:value="model.spotInUseAmount" placeholder="请输入现货对冲占用数量，适用于组合保证金模式" />
        </NFormItem>
        <NFormItem label="现货对冲占用币种，如 BTC，适用于组合保证金模式" path="spotInUseCurrency">
          <NInput v-model:value="model.spotInUseCurrency" placeholder="请输入现货对冲占用币种，如 BTC，适用于组合保证金模式" />
        </NFormItem>
        <NFormItem label="用户自定义现货占用数量，适用于组合保证金模式" path="customSpotInUseAmount">
          <NInput v-model:value="model.customSpotInUseAmount" placeholder="请输入用户自定义现货占用数量，适用于组合保证金模式" />
        </NFormItem>
        <NFormItem label="系统计算得到的最大可能现货占用数量，适用于组合保证金模式" path="maxSpotInUseAmount">
          <NInput v-model:value="model.maxSpotInUseAmount" placeholder="请输入系统计算得到的最大可能现货占用数量，适用于组合保证金模式" />
        </NFormItem>
        <NFormItem label="已实现收益，仅适用于交割/永续/期权" path="realizedProfitLoss">
          <NInput v-model:value="model.realizedProfitLoss" placeholder="请输入已实现收益，仅适用于交割/永续/期权" />
        </NFormItem>
        <NFormItem label="已结算收益，仅适用于全仓交割" path="settledProfitLoss">
          <NInput v-model:value="model.settledProfitLoss" placeholder="请输入已结算收益，仅适用于全仓交割" />
        </NFormItem>
        <NFormItem label="平仓订单累计收益额" path="cumulativePnl">
          <NInput v-model:value="model.cumulativePnl" placeholder="请输入平仓订单累计收益额" />
        </NFormItem>
        <NFormItem label="累计手续费金额，正数代表平台返佣，负数代表平台扣除" path="cumulativeFee">
          <NInput v-model:value="model.cumulativeFee" placeholder="请输入累计手续费金额，正数代表平台返佣，负数代表平台扣除" />
        </NFormItem>
        <NFormItem label="累计资金费用" path="cumulativeFundingFee">
          <NInput v-model:value="model.cumulativeFundingFee" placeholder="请输入累计资金费用" />
        </NFormItem>
        <NFormItem label="累计爆仓罚金，有值时为负数" path="liquidationPenalty">
          <NInput v-model:value="model.liquidationPenalty" placeholder="请输入累计爆仓罚金，有值时为负数" />
        </NFormItem>
        <NFormItem label="外部业务id，如体验券id" path="businessReferenceId">
          <NInput v-model:value="model.businessReferenceId" placeholder="请输入外部业务id，如体验券id" />
        </NFormItem>
        <NFormItem label="外部业务类型" path="businessReferenceType">
          <NInput v-model:value="model.businessReferenceType" placeholder="请输入外部业务类型" />
        </NFormItem>
        <NFormItem label="持仓创建时间" path="positionCreateTime">
          <NDatePicker v-model:formatted-value="model.positionCreateTime" type="date" value-format="yyyy-MM-dd HH:mm:ss"
            clearable />
        </NFormItem>
        <NFormItem label="最近一次持仓更新时间" path="positionUpdateTime">
          <NDatePicker v-model:formatted-value="model.positionUpdateTime" type="date" value-format="yyyy-MM-dd HH:mm:ss"
            clearable />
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
