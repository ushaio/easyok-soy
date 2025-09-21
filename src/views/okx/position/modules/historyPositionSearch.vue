<script setup lang="ts">
import { computed, watch } from 'vue';
import { useNaiveForm } from '@/hooks/common/form';
import { $t } from '@/locales';

defineOptions({
  name: 'HistoryPositionSearch'
});

interface DictData {
  smExchangeCode: CommonType.Option[];
}

interface Props {
  dictData: DictData;
}

// 接收字典数据
const { dictData } = withDefaults(defineProps<Props>(), {
  dictData: () => ({
    smExchangeCode: []
  })
});

interface Emits {
  (e: 'reset'): void;
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

const model = defineModel<Api.Exchange.HistoryPositionSearchParams>('model', { required: true });

// 产品类型选项
const instTypeOptions = [
  { label: '全部', value: '' },
  { label: '币币杠杆', value: 'MARGIN' },
  { label: '永续合约', value: 'SWAP' },
  { label: '交割合约', value: 'FUTURES' },
  { label: '期权', value: 'OPTION' }
];

// 保证金模式选项
const marginModeOptions = [
  { label: '全部', value: '' },
  { label: '全仓', value: 'cross' },
  { label: '逐仓', value: 'isolated' }
];

// 平仓类型选项
const lastCloseTypeOptions = [
  { label: '全部', value: '' },
  { label: '部分平仓', value: '1' },
  { label: '完全平仓', value: '2' },
  { label: '强平', value: '3' },
  { label: '强减', value: '4' },
  { label: 'ADL自动减仓', value: '5' }
];

// 持仓方向选项
const positionSideOptions = [
  { label: '全部', value: '' },
  { label: '做多', value: 'long' },
  { label: '做空', value: 'short' },
  { label: '买卖模式', value: 'net' }
];

async function reset() {
  await restoreValidation();
  emit('reset');
}

async function search() {
  await validate();
  emit('search');
}

// 监听所有搜索条件变化，自动触发搜索
watch(
  () => ({
    exchangeCode: model.value.exchangeCode,
    instType: model.value.instType,
    instId: model.value.instId,
    marginMode: model.value.marginMode,
    lastCloseType: model.value.lastCloseType,
    positionSide: model.value.positionSide
  }),
  (newValues, oldValues) => {
    // 检查是否有任何值发生变化
    const hasChanged = Object.keys(newValues).some(
      key => newValues[key as keyof typeof newValues] !== oldValues?.[key as keyof typeof oldValues]
    );

    // 检查是否至少有一个关键条件不为空（交易所）
    const hasKeyCondition = newValues.exchangeCode;

    if (hasChanged && hasKeyCondition) {
      search();
    }
  },
  { deep: true }
);
</script>

<template>
  <NCard :bordered="false" size="small" class="card-wrapper">
    <NCollapse default-expanded-names="history-position-search">
      <NCollapseItem :title="$t('common.search')" name="history-position-search">
        <NForm ref="formRef" :model="model" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="交易所" path="exchangeCode" class="pr-24px">
              <NSelect
                v-model:value="model.exchangeCode"
                placeholder="请选择交易所"
                :options="dictData.smExchangeCode"
                clearable
              />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="产品类型" path="instType" class="pr-24px">
              <NSelect
                v-model:value="model.instType"
                placeholder="请选择产品类型"
                :options="instTypeOptions"
                clearable
              />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="交易对" path="instId" class="pr-24px">
              <NInput v-model:value="model.instId" placeholder="请输入交易对，如BTC-USDT" />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="保证金模式" path="marginMode" class="pr-24px">
              <NSelect
                v-model:value="model.marginMode"
                placeholder="请选择保证金模式"
                :options="marginModeOptions"
                clearable
              />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="平仓类型" path="lastCloseType" class="pr-24px">
              <NSelect
                v-model:value="model.lastCloseType"
                placeholder="请选择平仓类型"
                :options="lastCloseTypeOptions"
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
            <NFormItemGi span="24 s:12 m:6" label="收益范围" path="realizedPnlMin" class="pr-24px">
              <NInputGroup>
                <NInputNumber
                  v-model:value="model.realizedPnlMin"
                  placeholder="最小收益"
                  :precision="2"
                  :show-button="false"
                  style="width: 50%"
                />
                <NInputGroupLabel>至</NInputGroupLabel>
                <NInputNumber
                  v-model:value="model.realizedPnlMax"
                  placeholder="最大收益"
                  :precision="2"
                  :show-button="false"
                  style="width: 50%"
                />
              </NInputGroup>
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="手续费范围" path="feeMin" class="pr-24px">
              <NInputGroup>
                <NInputNumber
                  v-model:value="model.feeMin"
                  placeholder="最小手续费"
                  :precision="4"
                  :show-button="false"
                  style="width: 50%"
                />
                <NInputGroupLabel>至</NInputGroupLabel>
                <NInputNumber
                  v-model:value="model.feeMax"
                  placeholder="最大手续费"
                  :precision="4"
                  :show-button="false"
                  style="width: 50%"
                />
              </NInputGroup>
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