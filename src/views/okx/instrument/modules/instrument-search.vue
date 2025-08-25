<script setup lang="ts">
import { computed } from 'vue';
import { NButton, NForm, NFormItem, NGrid, NGridItem, NInput, NSelect } from 'naive-ui';
import { useFormRules, useNaiveForm } from '@/hooks/common/form';
import { $t } from '@/locales';

defineOptions({
  name: 'InstrumentSearch'
});

interface Emits {
  (e: 'reset'): void;
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const model = defineModel<Api.Exchange.InstrumentSearchParams>('model', { required: true });

type RuleKey = Extract<keyof Api.Exchange.InstrumentSearchParams, 'instId' | 'baseCurrency'>;

const rules = computed<Record<RuleKey, App.Global.FormRule>>(() => {
  return {
    instId: useFormRules().patternRules.code,
    baseCurrency: useFormRules().patternRules.code
  };
});

const { formRef, validate, restoreValidation } = useNaiveForm();

const instTypeOptions = [
  { label: '全部', value: null },
  { label: '现货', value: 'SPOT' },
  { label: '期货', value: 'FUTURES' },
  { label: '期权', value: 'OPTION' }
];

const stateOptions = [
  { label: '全部', value: null },
  { label: '活跃', value: 'live' },
  { label: '暂停', value: 'suspend' }
];

async function reset() {
  await restoreValidation();
  emit('reset');
}

async function search() {
  await validate();
  emit('search');
}
</script>

<template>
  <NCard :title="$t('common.search')" :bordered="false" size="small" class="card-wrapper">
    <NForm ref="formRef" :model="model" :rules="rules" label-placement="left" :label-width="80">
      <NGrid responsive="screen" item-responsive>
        <NGridItem span="24 s:12 m:6">
          <NFormItem label="交易对" path="instId">
            <NInput v-model:value="model.instId" placeholder="请输入交易对" />
          </NFormItem>
        </NGridItem>
        <NGridItem span="24 s:12 m:6">
          <NFormItem label="交易货币" path="baseCurrency">
            <NInput v-model:value="model.baseCurrency" placeholder="请输入交易货币" />
          </NFormItem>
        </NGridItem>
        <NGridItem span="24 s:12 m:6">
          <NFormItem label="计价货币" path="quoteCurrency">
            <NInput v-model:value="model.quoteCurrency" placeholder="请输入计价货币" />
          </NFormItem>
        </NGridItem>
        <NGridItem span="24 s:12 m:6">
          <NFormItem label="类型" path="instType">
            <NSelect v-model:value="model.instType" :options="instTypeOptions" placeholder="请选择类型" />
          </NFormItem>
        </NGridItem>
        <NGridItem span="24 s:12 m:6">
          <NFormItem label="状态" path="state">
            <NSelect v-model:value="model.state" :options="stateOptions" placeholder="请选择状态" />
          </NFormItem>
        </NGridItem>
        <NGridItem span="24 s:12 m:6">
          <NFormItem>
            <NButton class="w-72px" @click="reset">
              <template #icon>
                <icon-ic-round-refresh class="text-icon" />
              </template>
              {{ $t('common.reset') }}
            </NButton>
            <NButton class="ml-12px w-72px" type="primary" ghost @click="search">
              <template #icon>
                <icon-ic-round-search class="text-icon" />
              </template>
              {{ $t('common.search') }}
            </NButton>
          </NFormItem>
        </NGridItem>
      </NGrid>
    </NForm>
  </NCard>
</template>

<style scoped>
.card-wrapper {
  --n-color: var(--card-color);
}
</style>
