<script setup lang="ts">
import { computed, reactive, watch } from 'vue';

defineOptions({
  name: 'AdminExchangeInstrumentDetailModal'
});

interface Props {
  /** the row data */
  rowData?: Api.Admin.AdminExchangeInstrument | null;
}

const props = defineProps<Props>();

const visible = defineModel<boolean>('visible', {
  default: false
});

const title = '交易品种维护详情';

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
    maxLever: '',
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

function handleUpdateModelWhenEdit() {
  if (props.rowData) {
    Object.assign(model, props.rowData);
  }
}

function closeModal() {
  visible.value = false;
}

watch(visible, () => {
  if (visible.value) {
    handleUpdateModelWhenEdit();
  }
});
</script>

<template>
  <NModal v-model:show="visible" :title="title" preset="dialog" style="width: 1200px">
    <div class="max-h-600px overflow-y-auto">
      <NForm :model="model" label-placement="left" label-width="auto">
        <NGrid :cols="2" :x-gap="24" :y-gap="16">
          <NFormItemGi label="交易所编码" path="exchangeCode">
            <NInput v-model:value="model.exchangeCode" placeholder="请输入交易所编码" disabled />
          </NFormItemGi>
          <NFormItemGi label="产品类型" path="instType">
            <NInput v-model:value="model.instType" placeholder="请输入产品类型" disabled />
          </NFormItemGi>
          <NFormItemGi label="产品ID" path="instId">
            <NInput v-model:value="model.instId" placeholder="请输入产品ID，如 BTC-USDT" disabled />
          </NFormItemGi>
          <NFormItemGi label="标的指数" path="underlying">
            <NInput v-model:value="model.underlying" placeholder="请输入标的指数，如 BTC-USD" disabled />
          </NFormItemGi>
          <NFormItemGi label="交易品种" path="instFamily">
            <NInput v-model:value="model.instFamily" placeholder="请输入交易品种，如 BTC-USD" disabled />
          </NFormItemGi>
          <NFormItemGi label="交易货币币种" path="baseCurrency">
            <NInput v-model:value="model.baseCurrency" placeholder="请输入交易货币币种，如 BTC" disabled />
          </NFormItemGi>
          <NFormItemGi label="计价货币币种" path="quoteCurrency">
            <NInput v-model:value="model.quoteCurrency" placeholder="请输入计价货币币种，如 USDT" disabled />
          </NFormItemGi>
          <NFormItemGi label="结算币种" path="settlementCurrency">
            <NInput v-model:value="model.settlementCurrency" placeholder="请输入盈亏结算和保证金币种" disabled />
          </NFormItemGi>
          <NFormItemGi label="合约面值" path="contractValue">
            <NInput v-model:value="model.contractValue" placeholder="请输入合约面值" disabled />
          </NFormItemGi>
          <NFormItemGi label="合约乘数" path="contractMultiplier">
            <NInput v-model:value="model.contractMultiplier" placeholder="请输入合约乘数" disabled />
          </NFormItemGi>
          <NFormItemGi label="合约面值计价币种" path="contractValueCurrency">
            <NInput v-model:value="model.contractValueCurrency" placeholder="请输入合约面值计价币种" disabled />
          </NFormItemGi>
          <NFormItemGi label="期权类型" path="optionType">
            <NInput v-model:value="model.optionType" placeholder="请输入期权类型，C或P" disabled />
          </NFormItemGi>
          <NFormItemGi label="行权价格" path="strikePrice">
            <NInput v-model:value="model.strikePrice" disabled />
          </NFormItemGi>
          <NFormItemGi label="上线时间" path="listTime">
            <NInput v-model:value="model.listTime" disabled />
          </NFormItemGi>
          <NFormItemGi label="集合竞价结束时间" path="auctionEndTime">
            <NInput v-model:value="model.auctionEndTime" disabled />
          </NFormItemGi>
          <NFormItemGi label="产品下线时间" path="expireTime">
            <NInput v-model:value="model.expireTime" disabled />
          </NFormItemGi>
          <NFormItemGi label="最大杠杆倍数" path="maxLever">
            <NInput v-model:value="model.maxLever" disabled />
          </NFormItemGi>
          <NFormItemGi label="下单价格精度" path="tickSize">
            <NInput v-model:value="model.tickSize" disabled />
          </NFormItemGi>
          <NFormItemGi label="下单数量精度" path="lotSize">
            <NInput v-model:value="model.lotSize" disabled />
          </NFormItemGi>
          <NFormItemGi label="最小下单数量" path="minSize">
            <NInput v-model:value="model.minSize" disabled />
          </NFormItemGi>
          <NFormItemGi label="合约类型" path="contractType">
            <NInput v-model:value="model.contractType" disabled />
          </NFormItemGi>
          <NFormItemGi label="合约日期别名" path="alias">
            <NInput v-model:value="model.alias" disabled />
          </NFormItemGi>
          <NFormItemGi label="产品状态" path="state">
            <NInput v-model:value="model.state" disabled />
          </NFormItemGi>
          <NFormItemGi label="交易规则类型" path="ruleType">
            <NInput v-model:value="model.ruleType" disabled />
          </NFormItemGi>
          <NFormItemGi label="限价单最大委托数量" path="maxLimitSize">
            <NInput v-model:value="model.maxLimitSize" disabled />
          </NFormItemGi>
          <NFormItemGi label="市价单最大委托数量" path="maxMarketSize">
            <NInput v-model:value="model.maxMarketSize" disabled />
          </NFormItemGi>
          <NFormItemGi label="限价单最大美元价值" path="maxLimitAmount">
            <NInput v-model:value="model.maxLimitAmount" disabled />
          </NFormItemGi>
          <NFormItemGi label="市价单最大美元价值" path="maxMarketAmount">
            <NInput v-model:value="model.maxMarketAmount" disabled />
          </NFormItemGi>
          <NFormItemGi label="时间加权单最大委托数量" path="maxTwapSize">
            <NInput v-model:value="model.maxTwapSize" disabled />
          </NFormItemGi>
          <NFormItemGi label="冰山委托最大委托数量" path="maxIcebergSize">
            <NInput v-model:value="model.maxIcebergSize" disabled />
          </NFormItemGi>
          <NFormItemGi label="计划委托最大委托数量" path="maxTriggerSize">
            <NInput v-model:value="model.maxTriggerSize" disabled />
          </NFormItemGi>
          <NFormItemGi label="止盈止损最大委托数量" path="maxStopSize">
            <NInput v-model:value="model.maxStopSize" disabled />
          </NFormItemGi>
          <NFormItemGi label="交割合约每日结算" path="futureSettlement">
            <NInput v-model:value="model.futureSettlement" disabled />
          </NFormItemGi>
        </NGrid>
      </NForm>
    </div>
    <template #action>
      <NSpace>
        <NButton @click="closeModal">关闭</NButton>
      </NSpace>
    </template>
  </NModal>
</template>

<style scoped></style>
