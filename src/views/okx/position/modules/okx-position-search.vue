<script setup lang="ts">
import { ref } from 'vue';
import { useNaiveForm } from '@/hooks/common/form';
import { $t } from '@/locales';

defineOptions({
  name: 'ExchangePositionSearch'
});

interface Emits {
  (e: 'reset'): void;
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

const model = defineModel<Api.Exchange.PositionSearchParams>('model', { required: true });

async function reset() {
  Object.assign(model.value.params!, {});
  await restoreValidation();
  emit('reset');
}

async function search() {
  await validate();
  emit('search');
}
</script>

<template>
  <NCard :bordered="false" size="small" class="card-wrapper">
    <NCollapse>
      <NCollapseItem :title="$t('common.search')" name="user-search">
        <NForm ref="formRef" :model="model" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="交易所代码" path="exchangeCode" class="pr-24px">
              <NInput v-model:value="model.exchangeCode" placeholder="请输入交易所代码" />
            </NFormItemGi>

            <NFormItemGi
              span="24 s:12 m:6"
              label="产品类型 MARGIN(币币杠杆)/SWAP(永续合约)/FUTURES(交割合约)/OPTION(期权)"
              path="instType"
              class="pr-24px"
            >
              <NSelect
                v-model:value="model.instType"
                placeholder="请选择产品类型 MARGIN(币币杠杆)/SWAP(永续合约)/FUTURES(交割合约)/OPTION(期权)"
                :options="[]"
                clearable
              />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="持仓ID" path="positionId" class="pr-24px">
              <NInput v-model:value="model.positionId" placeholder="请输入持仓ID" />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="持仓方向 long(开多)/short(开空)/net(买卖模式)"
              path="positionSide"
              class="pr-24px"
            >
              <NInput
                v-model:value="model.positionSide"
                placeholder="请输入持仓方向 long(开多)/short(开空)/net(买卖模式)"
              />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="持仓数量，逐仓自主划转模式下，转入保证金后会产生pos为0的仓位"
              path="positionAmount"
              class="pr-24px"
            >
              <NInput
                v-model:value="model.positionAmount"
                placeholder="请输入持仓数量，逐仓自主划转模式下，转入保证金后会产生pos为0的仓位"
              />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="仓位资产币种，仅适用于币币杠杆仓位"
              path="positionCurrency"
              class="pr-24px"
            >
              <NInput v-model:value="model.positionCurrency" placeholder="请输入仓位资产币种，仅适用于币币杠杆仓位" />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="可平仓数量，适用于币币杠杆、期权"
              path="availablePosition"
              class="pr-24px"
            >
              <NInput v-model:value="model.availablePosition" placeholder="请输入可平仓数量，适用于币币杠杆、期权" />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="开仓均价，会随结算周期变化" path="averagePrice" class="pr-24px">
              <NInput v-model:value="model.averagePrice" placeholder="请输入开仓均价，会随结算周期变化" />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="未结算均价，不受结算影响的加权开仓价格"
              path="unsettledAveragePrice"
              class="pr-24px"
            >
              <NInput
                v-model:value="model.unsettledAveragePrice"
                placeholder="请输入未结算均价，不受结算影响的加权开仓价格"
              />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="未实现收益（以标记价格计算）"
              path="unrealizedProfitLoss"
              class="pr-24px"
            >
              <NInput v-model:value="model.unrealizedProfitLoss" placeholder="请输入未实现收益（以标记价格计算）" />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="未实现收益率（以标记价格计算）"
              path="unrealizedProfitLossRate"
              class="pr-24px"
            >
              <NInput
                v-model:value="model.unrealizedProfitLossRate"
                placeholder="请输入未实现收益率（以标记价格计算）"
              />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="以最新成交价格计算的未实现收益，主要做展示使用"
              path="uplBasedOnLastPrice"
              class="pr-24px"
            >
              <NInput
                v-model:value="model.uplBasedOnLastPrice"
                placeholder="请输入以最新成交价格计算的未实现收益，主要做展示使用"
              />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="以最新成交价格计算的未实现收益率"
              path="uplRateBasedOnLastPrice"
              class="pr-24px"
            >
              <NInput
                v-model:value="model.uplRateBasedOnLastPrice"
                placeholder="请输入以最新成交价格计算的未实现收益率"
              />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="产品ID，如 BTC-USDT-SWAP;" path="instId" class="pr-24px">
              <NInput v-model:value="model.instId" placeholder="请输入产品ID，如 BTC-USDT-SWAP;" />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="产品ID，如 BTC-USDT-SWAP;" path="instId" class="pr-24px">
              <NInput v-model:value="model.instId" placeholder="请输入产品ID，如 BTC-USDT-SWAP;" />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="杠杆倍数，不适用于期权以及组合保证金模式下的全仓仓位"
              path="leverage"
              class="pr-24px"
            >
              <NInput
                v-model:value="model.leverage"
                placeholder="请输入杠杆倍数，不适用于期权以及组合保证金模式下的全仓仓位"
              />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="预估强平价，不适用于期权" path="liquidationPrice" class="pr-24px">
              <NInput v-model:value="model.liquidationPrice" placeholder="请输入预估强平价，不适用于期权" />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="最新标记价格" path="markPrice" class="pr-24px">
              <NInput v-model:value="model.markPrice" placeholder="请输入最新标记价格" />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="最新成交价" path="lastTradePrice" class="pr-24px">
              <NInput v-model:value="model.lastTradePrice" placeholder="请输入最新成交价" />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="最新指数价格" path="indexPrice" class="pr-24px">
              <NInput v-model:value="model.indexPrice" placeholder="请输入最新指数价格" />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="盈亏平衡价" path="breakEvenPrice" class="pr-24px">
              <NInput v-model:value="model.breakEvenPrice" placeholder="请输入盈亏平衡价" />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="初始保证金，仅适用于全仓"
              path="initialMarginRequirement"
              class="pr-24px"
            >
              <NInput v-model:value="model.initialMarginRequirement" placeholder="请输入初始保证金，仅适用于全仓" />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="保证金余额，可增减，仅适用于逐仓"
              path="marginBalance"
              class="pr-24px"
            >
              <NInput v-model:value="model.marginBalance" placeholder="请输入保证金余额，可增减，仅适用于逐仓" />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="保证金率" path="marginRatio" class="pr-24px">
              <NInput v-model:value="model.marginRatio" placeholder="请输入保证金率" />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="维持保证金" path="maintenanceMargin" class="pr-24px">
              <NInput v-model:value="model.maintenanceMargin" placeholder="请输入维持保证金" />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="占用保证金的币种" path="marginCurrency" class="pr-24px">
              <NInput v-model:value="model.marginCurrency" placeholder="请输入占用保证金的币种" />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="负债额，仅适用于币币杠杆" path="liabilityAmount" class="pr-24px">
              <NInput v-model:value="model.liabilityAmount" placeholder="请输入负债额，仅适用于币币杠杆" />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="负债币种，仅适用于币币杠杆" path="liabilityCurrency" class="pr-24px">
              <NInput v-model:value="model.liabilityCurrency" placeholder="请输入负债币种，仅适用于币币杠杆" />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="利息，已经生成的未扣利息" path="interestAccrued" class="pr-24px">
              <NInput v-model:value="model.interestAccrued" placeholder="请输入利息，已经生成的未扣利息" />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="最新成交ID" path="tradeId" class="pr-24px">
              <NInput v-model:value="model.tradeId" placeholder="请输入最新成交ID" />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="逐仓杠杆负债对应平仓挂单的数量"
              path="pendingCloseOrderLiability"
              class="pr-24px"
            >
              <NInput
                v-model:value="model.pendingCloseOrderLiability"
                placeholder="请输入逐仓杠杆负债对应平仓挂单的数量"
              />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="以美金价值为单位的持仓数量"
              path="positionNotionalUsd"
              class="pr-24px"
            >
              <NInput v-model:value="model.positionNotionalUsd" placeholder="请输入以美金价值为单位的持仓数量" />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="ADL信号区，分为5档，从1到5，数字越小代表adl强度越弱"
              path="adlSignalZone"
              class="pr-24px"
            >
              <NInput
                v-model:value="model.adlSignalZone"
                placeholder="请输入ADL信号区，分为5档，从1到5，数字越小代表adl强度越弱"
              />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="现货对冲占用数量，适用于组合保证金模式"
              path="spotInUseAmount"
              class="pr-24px"
            >
              <NInput
                v-model:value="model.spotInUseAmount"
                placeholder="请输入现货对冲占用数量，适用于组合保证金模式"
              />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="现货对冲占用币种，如 BTC，适用于组合保证金模式"
              path="spotInUseCurrency"
              class="pr-24px"
            >
              <NInput
                v-model:value="model.spotInUseCurrency"
                placeholder="请输入现货对冲占用币种，如 BTC，适用于组合保证金模式"
              />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="用户自定义现货占用数量，适用于组合保证金模式"
              path="customSpotInUseAmount"
              class="pr-24px"
            >
              <NInput
                v-model:value="model.customSpotInUseAmount"
                placeholder="请输入用户自定义现货占用数量，适用于组合保证金模式"
              />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="系统计算得到的最大可能现货占用数量，适用于组合保证金模式"
              path="maxSpotInUseAmount"
              class="pr-24px"
            >
              <NInput
                v-model:value="model.maxSpotInUseAmount"
                placeholder="请输入系统计算得到的最大可能现货占用数量，适用于组合保证金模式"
              />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="已实现收益，仅适用于交割/永续/期权"
              path="realizedProfitLoss"
              class="pr-24px"
            >
              <NInput v-model:value="model.realizedProfitLoss" placeholder="请输入已实现收益，仅适用于交割/永续/期权" />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="已结算收益，仅适用于全仓交割"
              path="settledProfitLoss"
              class="pr-24px"
            >
              <NInput v-model:value="model.settledProfitLoss" placeholder="请输入已结算收益，仅适用于全仓交割" />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="平仓订单累计收益额" path="cumulativePnl" class="pr-24px">
              <NInput v-model:value="model.cumulativePnl" placeholder="请输入平仓订单累计收益额" />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="累计手续费金额，正数代表平台返佣，负数代表平台扣除"
              path="cumulativeFee"
              class="pr-24px"
            >
              <NInput
                v-model:value="model.cumulativeFee"
                placeholder="请输入累计手续费金额，正数代表平台返佣，负数代表平台扣除"
              />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="累计资金费用" path="cumulativeFundingFee" class="pr-24px">
              <NInput v-model:value="model.cumulativeFundingFee" placeholder="请输入累计资金费用" />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="累计爆仓罚金，有值时为负数"
              path="liquidationPenalty"
              class="pr-24px"
            >
              <NInput v-model:value="model.liquidationPenalty" placeholder="请输入累计爆仓罚金，有值时为负数" />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="外部业务id，如体验券id" path="businessReferenceId" class="pr-24px">
              <NInput v-model:value="model.businessReferenceId" placeholder="请输入外部业务id，如体验券id" />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="外部业务类型" path="businessReferenceType" class="pr-24px">
              <NSelect
                v-model:value="model.businessReferenceType"
                placeholder="请选择外部业务类型"
                :options="[]"
                clearable
              />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="持仓创建时间" path="positionCreateTime" class="pr-24px">
              <NDatePicker
                v-model:formatted-value="model.positionCreateTime"
                type="date"
                value-format="yyyy-MM-dd"
                clearable
              />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="最近一次持仓更新时间" path="positionUpdateTime" class="pr-24px">
              <NDatePicker
                v-model:formatted-value="model.positionUpdateTime"
                type="date"
                value-format="yyyy-MM-dd"
                clearable
              />
            </NFormItemGi>
            <NFormItemGi span="24" class="pr-24px">
              <NSpace class="w-full" justify="end">
                <NButton @click="reset">
                  <template #icon>
                    <icon-ic-round-refresh class="text-icon" />
                  </template>
                  {{ $t('common.reset') }}
                </NButton>
                <NButton type="primary" ghost @click="search">
                  <template #icon>
                    <icon-ic-round-search class="text-icon" />
                  </template>
                  {{ $t('common.search') }}
                </NButton>
              </NSpace>
            </NFormItemGi>
          </NGrid>
        </NForm>
      </NCollapseItem>
    </NCollapse>
  </NCard>
</template>

<style scoped></style>
