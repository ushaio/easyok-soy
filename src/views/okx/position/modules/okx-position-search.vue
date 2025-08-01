<script setup lang="ts">
import { ref } from 'vue';
import {
  NButton,
  NCard,
  NCollapse,
  NCollapseItem,
  NDatePicker,
  NForm,
  NFormItemGi,
  NGrid,
  NInput,
  NSelect,
  NSpace
} from 'naive-ui';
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

async function reset() {
  Object.assign(model.value, {
    exchangeCode: '',
    userId: '',
    instType: '',
    marginMode: '',
    positionId: '',
    positionSide: '',
    instId: '',
    positionAmount: '',
    positionCurrency: '',
    unrealizedProfitLoss: '',
    leverage: '',
    markPrice: '',
    liquidationPrice: '',
    marginRatio: '',
    positionCreateTime: '',
    positionUpdateTime: ''
  });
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
      <NCollapseItem :title="$t('common.search')" name="position-search">
        <NForm ref="formRef" :model="model" label-placement="left" :label-width="100">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="交易所代码" path="exchangeCode" class="pr-24px">
              <NInput v-model:value="model.exchangeCode" placeholder="请输入交易所代码" clearable />
            </NFormItemGi>

            <NFormItemGi span="24 s:12 m:6" label="产品类型" path="instType" class="pr-24px">
              <NSelect
                v-model:value="model.instType"
                placeholder="请选择产品类型"
                :options="instTypeOptions"
                clearable
              />
            </NFormItemGi>

            <NFormItemGi span="24 s:12 m:6" label="保证金模式" path="marginMode" class="pr-24px">
              <NSelect
                v-model:value="model.marginMode"
                placeholder="请选择保证金模式"
                :options="marginModeOptions"
                clearable
              />
            </NFormItemGi>

            <NFormItemGi span="24 s:12 m:6" label="持仓方向" path="positionSide" class="pr-24px">
              <NSelect
                v-model:value="model.positionSide"
                placeholder="请选择持仓方向"
                :options="positionSideOptions"
                clearable
              />
            </NFormItemGi>

            <NFormItemGi span="24 s:12 m:6" label="产品ID" path="instId" class="pr-24px">
              <NInput v-model:value="model.instId" placeholder="请输入产品ID，如 BTC-USDT-SWAP" clearable />
            </NFormItemGi>

            <NFormItemGi span="24 s:12 m:6" label="持仓ID" path="positionId" class="pr-24px">
              <NInput v-model:value="model.positionId" placeholder="请输入持仓ID" clearable />
            </NFormItemGi>

            <NFormItemGi span="24 s:12 m:6" label="仓位币种" path="positionCurrency" class="pr-24px">
              <NInput v-model:value="model.positionCurrency" placeholder="请输入仓位币种" clearable />
            </NFormItemGi>

            <NFormItemGi span="24 s:12 m:6" label="用户ID" path="userId" class="pr-24px">
              <NInput v-model:value="model.userId" placeholder="请输入用户ID" clearable />
            </NFormItemGi>

            <NFormItemGi span="24 s:12 m:6" label="创建时间" path="positionCreateTime" class="pr-24px">
              <NDatePicker
                v-model:formatted-value="model.positionCreateTime"
                type="date"
                value-format="yyyy-MM-dd"
                placeholder="请选择创建时间"
                clearable
              />
            </NFormItemGi>

            <NFormItemGi span="24 s:12 m:6" label="更新时间" path="positionUpdateTime" class="pr-24px">
              <NDatePicker
                v-model:formatted-value="model.positionUpdateTime"
                type="date"
                value-format="yyyy-MM-dd"
                placeholder="请选择更新时间"
                clearable
              />
            </NFormItemGi>

            <NFormItemGi span="24" class="pr-24px">
              <NSpace class="w-full" justify="end">
                <NButton @click="reset">
                  {{ $t('common.reset') }}
                </NButton>
                <NButton type="primary" ghost @click="search">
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
