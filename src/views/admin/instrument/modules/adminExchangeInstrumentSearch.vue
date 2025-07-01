<script setup lang="ts">
import { computed, watch } from 'vue';
import { useNaiveForm } from '@/hooks/common/form';
import { $t } from '@/locales';

defineOptions({
  name: 'AdminExchangeInstrumentSearch'
});

interface DictData {
  okState: CommonType.Option[];
  okRuleType: CommonType.Option[];
  smExchangeCode: CommonType.Option[];
  okCtType: CommonType.Option[];
  okInstType: CommonType.Option[];
}

interface Props {
  dictData: DictData;
}

// 接收字典数据
const { dictData } = withDefaults(defineProps<Props>(), {
  dictData: () => ({
    okState: [],
    okRuleType: [],
    smExchangeCode: [],
    okCtType: [],
    okInstType: []
  })
});

interface Emits {
  (e: 'reset'): void;
  (e: 'search'): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

const model = defineModel<Api.Admin.AdminExchangeInstrumentSearchParams>('model', { required: true });

// 处理instId的类型转换
const instIdValue = computed({
  get: () => model.value.instId?.toString() || '',
  set: (value: string) => {
    model.value.instId = value || null;
  }
});

async function reset() {
  Object.assign(model.value.params!, {});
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
    instFamily: model.value.instFamily,
    baseCurrency: model.value.baseCurrency,
    contractType: model.value.contractType,
    state: model.value.state,
    ruleType: model.value.ruleType
  }),
  (newValues, oldValues) => {
    // 检查是否有任何值发生变化
    const hasChanged = Object.keys(newValues).some(
      key => newValues[key as keyof typeof newValues] !== oldValues?.[key as keyof typeof oldValues]
    );

    // 检查是否至少有一个关键条件不为空（交易所或产品类型）
    const hasKeyCondition = newValues.exchangeCode || newValues.instType;

    if (hasChanged && hasKeyCondition) {
      search();
    }
  },
  { deep: true }
);
</script>

<template>
  <NCard :bordered="false" size="small" class="card-wrapper">
    <NCollapse default-expanded-names="user-search">
      <NCollapseItem :title="$t('common.search')" name="user-search">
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
                :options="dictData.okInstType"
                clearable
              />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="产品ID" path="instId" class="pr-24px">
              <NInput v-model:value="instIdValue" placeholder="请输入产品ID" />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="交易品种" path="instFamily" class="pr-24px">
              <NInput v-model:value="model.instFamily" placeholder="请输入交易品种" />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="交易货币" path="baseCurrency" class="pr-24px">
              <NInput v-model:value="model.baseCurrency" placeholder="请输入交易货币" />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="合约类型" path="contractType" class="pr-24px">
              <NSelect
                v-model:value="model.contractType"
                placeholder="请选择合约类型"
                :options="dictData.okCtType"
                clearable
              />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="产品状态" path="state" class="pr-24px">
              <NSelect v-model:value="model.state" placeholder="请选择产品状态" :options="dictData.okState" clearable />
            </NFormItemGi>
            <NFormItemGi span="24 s:12 m:6" label="交易规则" path="ruleType" class="pr-24px">
              <NSelect
                v-model:value="model.ruleType"
                placeholder="请选择交易规则类型"
                :options="dictData.okRuleType"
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
