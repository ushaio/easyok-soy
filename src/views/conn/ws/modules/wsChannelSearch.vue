<script setup lang="ts">
import { ref } from 'vue';
import { useNaiveForm } from '@/hooks/common/form';
import { $t } from '@/locales';

defineOptions({
  name: 'WsChannelSearch'
});

interface Emits {
  (e: 'reset'): void;
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

const model = defineModel<Api.Conn.SmWsChannelSearchParams>('model', { required: true });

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
            <NFormItemGi span="24 s:12 m:6" label="" path="exchangeCode" class="pr-24px">
              <NInput v-model:value="model.exchangeCode" placeholder="请输入" />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="类型：私有、公共、业务" path="channelType" class="pr-24px">
              <NSelect
                v-model:value="model.channelType"
                placeholder="请选择类型：私有、公共、业务"
                :options="[]"
                clearable
              />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="" path="channelName" class="pr-24px">
              <NInput v-model:value="model.channelName" placeholder="请输入" />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="" path="statusFlag" class="pr-24px">
              <NInput v-model:value="model.statusFlag" placeholder="请输入" />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="" path="remark" class="pr-24px">
              <NInput v-model:value="model.remark" placeholder="请输入" />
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
