<script setup lang="ts">
import { computed } from 'vue';
import { NButton, NForm, NFormItem, NGrid, NGridItem, NInput, NSelect } from 'naive-ui';
import { useDict } from '@/hooks/business/dict';

defineOptions({
  name: 'UserExchangeApiSearch'
});

interface Props {
  model: Api.Conn.UserExchangeApiSearchParams;
  exchangeOptions: Api.Conn.ExchangeOption[];
}

interface Emits {
  (e: 'reset'): void;
  (e: 'search'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const { options: statusOptions } = useDict('sys_normal_disable');

// 交易所选项
const exchangeSelectOptions = computed(() => [
  { label: '全部交易所', value: '' },
  ...props.exchangeOptions.map(opt => ({
    label: opt.label,
    value: opt.value
  }))
]);

// 状态选项
const statusSelectOptions = computed(() => [
  { label: '全部状态', value: '' },
  ...statusOptions.value
]);

function reset() {
  emit('reset');
}

function search() {
  emit('search');
}
</script>

<template>
  <NCard title="搜索条件" :bordered="false" size="small" class="card-wrapper">
    <NForm ref="queryFormRef" :model="model" label-placement="left" :label-width="80">
      <NGrid responsive="screen" item-responsive>
        <NGridItem span="24 s:12 m:6">
          <NFormItem label="用户ID" path="userId">
            <NInput v-model:value="model.userId" placeholder="请输入用户ID" clearable />
          </NFormItem>
        </NGridItem>
        
        <NGridItem span="24 s:12 m:6">
          <NFormItem label="交易所" path="exchangeCode">
            <NSelect
              v-model:value="model.exchangeCode"
              :options="exchangeSelectOptions"
              placeholder="请选择交易所"
              clearable
            />
          </NFormItem>
        </NGridItem>
        
        <NGridItem span="24 s:12 m:6">
          <NFormItem label="API Key" path="apiKey">
            <NInput v-model:value="model.apiKey" placeholder="请输入API Key" clearable />
          </NFormItem>
        </NGridItem>
        
        <NGridItem span="24 s:12 m:6">
          <NFormItem label="项目名称" path="projectName">
            <NInput v-model:value="model.projectName" placeholder="请输入项目名称" clearable />
          </NFormItem>
        </NGridItem>
        
        <NGridItem span="24 s:12 m:6">
          <NFormItem label="状态" path="status">
            <NSelect
              v-model:value="model.status"
              :options="statusSelectOptions"
              placeholder="请选择状态"
              clearable
            />
          </NFormItem>
        </NGridItem>
        
        <NGridItem span="24 s:12 m:6">
          <div class="flex-y-center justify-end gap-12px">
            <NButton @click="reset">
              <template #icon>
                <icon-ic-round-refresh class="text-icon" />
              </template>
              重置
            </NButton>
            <NButton type="primary" ghost @click="search">
              <template #icon>
                <icon-ic-round-search class="text-icon" />
              </template>
              搜索
            </NButton>
          </div>
        </NGridItem>
      </NGrid>
    </NForm>
  </NCard>
</template>

<style scoped></style>