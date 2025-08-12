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

const model = defineModel<Api.Alert.AlertSearchParams>('model', { required: true });

// 预警类型选项
const alertTypeOptions = [
  { label: '价格预警', value: 'price' },
  { label: '涨跌幅预警', value: 'change' },
  { label: '成交量预警', value: 'volume' },
  { label: '持仓预警', value: 'position' }
];

// 状态选项
const statusOptions = [
  { label: '启用', value: '1' },
  { label: '停用', value: '0' }
];

// 交易对选项
const instIdOptions = [
  { label: 'BTC-USDT', value: 'BTC-USDT' },
  { label: 'ETH-USDT', value: 'ETH-USDT' },
  { label: 'SOL-USDT', value: 'SOL-USDT' },
  { label: 'DOGE-USDT', value: 'DOGE-USDT' },
  { label: 'ADA-USDT', value: 'ADA-USDT' },
  { label: 'DOT-USDT', value: 'DOT-USDT' },
  { label: 'AVAX-USDT', value: 'AVAX-USDT' },
  { label: 'LINK-USDT', value: 'LINK-USDT' },
  { label: 'UNI-USDT', value: 'UNI-USDT' },
  { label: 'MATIC-USDT', value: 'MATIC-USDT' }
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
  <NCard :bordered="false" size="small" class="card-wrapper">
    <NCollapse>
      <NCollapseItem :title="$t('common.search')" name="alert-search">
        <NForm ref="formRef" :model="model" label-placement="left" :label-width="80">
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi span="24 s:12 m:6" label="预警名称" path="alertName" class="pr-24px">
              <NInput 
                v-model:value="model.alertName" 
                placeholder="请输入预警名称"
                clearable
              />
            </NFormItemGi>
            
            <NFormItemGi span="24 s:12 m:6" label="交易对" path="instId" class="pr-24px">
              <NSelect
                v-model:value="model.instId"
                placeholder="请选择交易对"
                :options="instIdOptions"
                filterable
                clearable
              />
            </NFormItemGi>
            
            <NFormItemGi span="24 s:12 m:6" label="预警类型" path="alertType" class="pr-24px">
              <NSelect
                v-model:value="model.alertType"
                placeholder="请选择预警类型"
                :options="alertTypeOptions"
                clearable
              />
            </NFormItemGi>
            
            <NFormItemGi span="24 s:12 m:6" label="状态" path="status" class="pr-24px">
              <NSelect
                v-model:value="model.status"
                placeholder="请选择状态"
                :options="statusOptions"
                clearable
              />
            </NFormItemGi>
            
            <NFormItemGi span="24 s:12 m:12" class="pr-24px">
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
