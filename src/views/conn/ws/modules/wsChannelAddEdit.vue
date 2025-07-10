<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import { fetchCreateWsChannel, fetchUpdateWsChannel } from '@/service/api/conn/ws/connWsChannel';
import { useFormRules, useNaiveForm } from '@/hooks/common/form';
import { $t } from '@/locales';

defineOptions({
  name: 'WsChannelOperateDrawer'
});

interface Props {
  /** the type of operation */
  operateType: NaiveUI.TableOperateType;
  /** the edit row data */
  rowData?: Api.Conn.SmWsChannel | null;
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
    add: '新增websocket频道列',
    edit: '编辑websocket频道列'
  };
  return titles[props.operateType];
});

type Model = Api.System.WsChannelOperateParams;

const model: Model = reactive(createDefaultModel());

function createDefaultModel(): Model {
  return {
    rowId: null,
    exchangeCode: '',
    channelType: '',
    channelName: '',
    statusFlag: '',
    remark: ''
  };
}

type RuleKey = Extract<keyof Model, 'rowId'>;

const rules: Record<RuleKey, App.Global.FormRule> = {
  rowId: createRequiredRule('不能为空')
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
    const { rowId, exchangeCode, channelType, channelName, statusFlag, remark } = model;
    const { error } = await fetchCreateWsChannel({ rowId, exchangeCode, channelType, channelName, statusFlag, remark });
    if (error) return;
  }

  if (props.operateType === 'edit') {
    const { rowId, exchangeCode, channelType, channelName, statusFlag, remark } = model;
    const { error } = await fetchUpdateWsChannel({ rowId, exchangeCode, channelType, channelName, statusFlag, remark });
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
        <NFormItem label="" path="exchangeCode">
          <NInput v-model:value="model.exchangeCode" placeholder="请输入" />
        </NFormItem>
        <NFormItem label="类型：私有、公共、业务" path="channelType">
          <NInput v-model:value="model.channelType" placeholder="请输入类型：私有、公共、业务" />
        </NFormItem>
        <NFormItem label="" path="channelName">
          <NInput v-model:value="model.channelName" placeholder="请输入" />
        </NFormItem>
        <NFormItem label="" path="statusFlag">
          <NInput v-model:value="model.statusFlag" placeholder="请输入" />
        </NFormItem>
        <NFormItem label="" path="remark">
          <NInput v-model:value="model.remark" placeholder="请输入" />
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
