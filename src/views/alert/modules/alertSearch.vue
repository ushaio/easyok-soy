<script setup lang="ts">
import { useNaiveForm } from '@/hooks/common/form';
import { $t } from '@/locales';

defineOptions({
  name: 'AlertSearch'
});

interface Emits {
  (e: 'reset'): void;
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

const model = defineModel<any>('model', { required: true });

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
  <NCard :bordered="false" size="small" class="card-wrapper">
    <NCollapse>
      <NCollapseItem :title="$t('common.search')" name="alert-search">
        <NForm ref="formRef" :model="model" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="8" label="预警名称" path="alertName" class="pr-24px">
              <NInput v-model:value="model.alertName" placeholder="请输入预警名称" />
            </NFormItemGi>
            <NFormItemGi span="8" label="预警类型" path="alertType" class="pr-24px">
              <NSelect 
                v-model:value="model.alertType" 
                placeholder="请选择预警类型"
                :options="[
                  { label: '价格预警', value: 'PRICE' },
                  { label: '涨跌幅预警', value: 'CHANGE' },
                  { label: '成交量预警', value: 'VOLUME' },
                  { label: '持仓预警', value: 'POSITION' }
                ]"
                clearable
              />
            </NFormItemGi>
            <NFormItemGi span="8" label="币种/交易对" path="instId" class="pr-24px">
              <NInput v-model:value="model.instId" placeholder="请输入币种或交易对" />
            </NFormItemGi>
            <NFormItemGi span="8" class="pr-24px">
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

<style scoped>
.card-wrapper {
  @apply rounded-8px shadow-sm;
}
</style>