<script setup lang="ts">
import { ref } from "vue";
import { useNaiveForm } from "@/hooks/common/form";
import { $t } from "@/locales";

defineOptions({
  name: "okxInstrumentSearch",
});

interface Emits {
  (e: "reset"): void;
  (e: "search"): void;
}

const emit = defineEmits<Emits>();

const { formRef, validate, restoreValidation } = useNaiveForm();

const model = defineModel<Api.Exchange.InstrumentSearchParams>("model", {
  required: true,
});

async function reset() {
  if (model.value && model.value.params) {
    Object.assign(model.value.params, {});
  }
  await restoreValidation();
  emit("reset");
}

async function search() {
  await validate();
  emit("search");
}
</script>

<template>
  <NCard :bordered="false" size="small" class="card-wrapper">
    <NCollapse>
      <NCollapseItem :title="$t('common.search')" name="user-search">
        <NForm
          ref="formRef"
          :model="model"
          label-placement="left"
          :label-width="80"
        >
          <NGrid responsive="screen" item-responsive>
            <NFormItemGi
              span="24 s:12 m:6"
              label="交易所"
              path="exchangeCode"
              class="pr-24px"
            >
              <NInput
                v-model:value="model.exchangeCode"
                placeholder="请输入交易所代码"
              />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="产品类型"
              path="instrumentType"
              class="pr-24px"
            >
              <NSelect
                v-model:value="model.instrumentType"
                placeholder="请选择产品类型"
                :options="[]"
                clearable
              />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="交易对"
              path="instrumentId"
              class="pr-24px"
            >
              <NInput
                v-model:value="model.instrumentId"
                placeholder="请输入交易对，如 BTC-USDT"
              />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="交易品种"
              path="instrumentFamily"
              class="pr-24px"
            >
              <NInput
                v-model:value="model.instrumentFamily"
                placeholder="请输入交易品种，如 BTC-USD"
              />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="交易货币"
              path="baseCurrency"
              class="pr-24px"
            >
              <NInput
                v-model:value="model.baseCurrency"
                placeholder="请输入交易货币，如 BTC"
              />
            </NFormItemGi>
            <NFormItemGi
              span="24 s:12 m:6"
              label="计价货币"
              path="quoteCurrency"
              class="pr-24px"
            >
              <NInput
                v-model:value="model.quoteCurrency"
                placeholder="请输入计价货币，如 USDT"
              />
            </NFormItemGi>
            <NFormItemGi span="24" class="pr-24px">
              <NSpace class="w-full" justify="end">
                <NButton @click="reset">
                  <template #icon>
                    <icon-ic-round-refresh class="text-icon" />
                  </template>
                  {{ $t("common.reset") }}
                </NButton>
                <NButton type="primary" ghost @click="search">
                  <template #icon>
                    <icon-ic-round-search class="text-icon" />
                  </template>
                  {{ $t("common.search") }}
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
