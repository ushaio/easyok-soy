<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { $t } from "@/locales";

defineOptions({
  name: "OkxQuickTradeDrawer",
});

interface Props {
  /** 交易对ID */
  instrumentId: string;
  /** 市场数据 */
  marketData?: any;
}

const props = defineProps<Props>();

interface Emits {
  (e: "submitted"): void;
}

const emit = defineEmits<Emits>();

const visible = defineModel<boolean>("visible", {
  default: false,
});

// 交易类型：buy 买入，sell 卖出
const tradeType = ref<"buy" | "sell">("buy");

// 订单类型：market 市价，limit 限价
const orderType = ref<"market" | "limit">("limit");

// 交易表单数据
const tradeForm = reactive({
  price: "", // 价格
  quantity: "", // 数量
  amount: "", // 金额
});

// 计算属性
const title = computed(() => {
  return `快捷交易 - ${props.instrumentId}`;
});

const currentPrice = computed(() => {
  return props.marketData?.last || "0";
});

const priceChange = computed(() => {
  return props.marketData?.changePercent || "0.00";
});

const isPriceUp = computed(() => {
  return Number.parseFloat(priceChange.value) >= 0;
});

// 重置表单
function resetForm() {
  tradeForm.price = currentPrice.value;
  tradeForm.quantity = "";
  tradeForm.amount = "";
}

// 关闭抽屉
function closeDrawer() {
  visible.value = false;
  resetForm();
}

// 切换交易类型
function switchTradeType(type: "buy" | "sell") {
  tradeType.value = type;
}

// 切换订单类型
function switchOrderType(type: "market" | "limit") {
  orderType.value = type;
  if (type === "market") {
    tradeForm.price = currentPrice.value;
  }
}

// 计算金额
function calculateAmount() {
  if (tradeForm.price && tradeForm.quantity) {
    const price = Number.parseFloat(tradeForm.price);
    const quantity = Number.parseFloat(tradeForm.quantity);
    if (!Number.isNaN(price) && !Number.isNaN(quantity)) {
      tradeForm.amount = (price * quantity).toFixed(6);
    }
  }
}

// 计算数量
function calculateQuantity() {
  if (tradeForm.price && tradeForm.amount) {
    const price = Number.parseFloat(tradeForm.price);
    const amount = Number.parseFloat(tradeForm.amount);
    if (!Number.isNaN(price) && !Number.isNaN(amount) && price > 0) {
      tradeForm.quantity = (amount / price).toFixed(6);
    }
  }
}

// 快捷数量按钮
function setQuickQuantity(percentage: number) {
  // 这里可以根据用户余额计算
  // 暂时使用示例数据
  const maxQuantity = 1000; // 示例最大数量
  const quantity = ((maxQuantity * percentage) / 100).toFixed(6);
  tradeForm.quantity = quantity;
  calculateAmount();
}

// 提交交易
async function handleSubmit() {
  try {
    // 验证表单
    if (!tradeForm.quantity || Number.parseFloat(tradeForm.quantity) <= 0) {
      window.$message?.error("请输入有效的交易数量");
      return;
    }

    if (
      orderType.value === "limit" &&
      (!tradeForm.price || Number.parseFloat(tradeForm.price) <= 0)
    ) {
      window.$message?.error("请输入有效的交易价格");
      return;
    }

    // 这里应该调用实际的交易API
    console.log("提交交易订单:", {
      instrumentId: props.instrumentId,
      tradeType: tradeType.value,
      orderType: orderType.value,
      price: tradeForm.price,
      quantity: tradeForm.quantity,
      amount: tradeForm.amount,
    });

    // 模拟API调用
    window.$message?.success(
      `${tradeType.value === "buy" ? "买入" : "卖出"}订单提交成功`
    );

    closeDrawer();
    emit("submitted");
  } catch (error) {
    window.$message?.error("交易提交失败，请重试");
    console.error("交易提交错误:", error);
  }
}

// 监听价格变化，自动计算金额
watch(() => tradeForm.price, calculateAmount);
watch(() => tradeForm.quantity, calculateAmount);
watch(() => tradeForm.amount, calculateQuantity);

// 监听抽屉显示状态
watch(visible, (newVisible) => {
  if (newVisible) {
    resetForm();
  }
});

// 监听当前价格变化
watch(
  () => currentPrice.value,
  (newPrice) => {
    if (orderType.value === "market") {
      tradeForm.price = newPrice;
    }
  }
);
</script>

<template>
  <NDrawer v-model:show="visible" :title="title" display-directive="show" :width="400" class="max-w-90%">
    <NDrawerContent :title="title" :native-scrollbar="false" closable>
      <!-- 价格信息 -->
      <div class="price-info mb-4">
        <div class="flex items-center justify-between">
          <span class="text-lg font-bold">{{ instrumentId }}</span>
          <div class="flex items-center gap-2">
            <span class="text-xl font-mono">{{ currentPrice }}</span>
            <span :class="[
              'text-sm font-medium',
              isPriceUp ? 'text-green-500' : 'text-red-500',
            ]">
              {{ isPriceUp ? "+" : "" }}{{ priceChange }}%
            </span>
          </div>
        </div>
      </div>

      <!-- 交易类型切换 -->
      <div class="trade-type-tabs mb-4">
        <NButtonGroup>
          <NButton :type="tradeType === 'buy' ? 'success' : 'default'" @click="switchTradeType('buy')">
            买入
          </NButton>
          <NButton :type="tradeType === 'sell' ? 'error' : 'default'" @click="switchTradeType('sell')">
            卖出
          </NButton>
        </NButtonGroup>
      </div>

      <!-- 订单类型切换 -->
      <div class="order-type-tabs mb-4">
        <NRadioGroup v-model:value="orderType" @update:value="switchOrderType">
          <NRadio value="limit">限价单</NRadio>
          <NRadio value="market">市价单</NRadio>
        </NRadioGroup>
      </div>

      <!-- 交易表单 -->
      <NForm :model="tradeForm" label-placement="top">
        <!-- 价格输入 -->
        <NFormItem v-if="orderType === 'limit'" label="价格">
          <NInputGroup>
            <NInput v-model:value="tradeForm.price" placeholder="请输入价格" />
            <NInputGroupLabel>USDT</NInputGroupLabel>
          </NInputGroup>
        </NFormItem>

        <!-- 数量输入 -->
        <NFormItem label="数量">
          <NInputGroup>
            <NInput v-model:value="tradeForm.quantity" placeholder="请输入数量" />
            <NInputGroupLabel>{{
              instrumentId.split("-")[0]
            }}</NInputGroupLabel>
          </NInputGroup>

          <!-- 快捷数量按钮 -->
          <div class="quick-quantity-buttons mt-2">
            <NSpace>
              <NSlider v-model:value="tradeForm.quantity" :min="0" :max="100" :step="1" />
            </NSpace>
          </div>
        </NFormItem>

        <!-- 金额显示 -->
        <NFormItem label="金额">
          <NInputGroup>
            <NInput v-model:value="tradeForm.amount" placeholder="自动计算" readonly />
            <NInputGroupLabel>USDT</NInputGroupLabel>
          </NInputGroup>
        </NFormItem>
      </NForm>

      <!-- 交易信息摘要 -->
      <div class="trade-summary mt-4 p-3 bg-gray-50 rounded">
        <div class="flex justify-between text-sm">
          <span>交易类型:</span>
          <span :class="tradeType === 'buy' ? 'text-green-600' : 'text-red-600'">
            {{ tradeType === "buy" ? "买入" : "卖出" }}
          </span>
        </div>
        <div class="flex justify-between text-sm mt-1">
          <span>订单类型:</span>
          <span>{{ orderType === "limit" ? "限价单" : "市价单" }}</span>
        </div>
        <div v-if="orderType === 'limit'" class="flex justify-between text-sm mt-1">
          <span>价格:</span>
          <span>{{ tradeForm.price || "-" }} USDT</span>
        </div>
        <div class="flex justify-between text-sm mt-1">
          <span>数量:</span>
          <span>{{ tradeForm.quantity || "-" }}
            {{ instrumentId.split("-")[0] }}</span>
        </div>
        <div class="flex justify-between text-sm mt-1">
          <span>预估金额:</span>
          <span>{{ tradeForm.amount || "-" }} USDT</span>
        </div>
      </div>

      <template #footer>
        <NSpace :size="16">
          <NButton @click="closeDrawer">取消</NButton>
          <NButton :type="tradeType === 'buy' ? 'success' : 'error'" @click="handleSubmit">
            {{ tradeType === "buy" ? "买入" : "卖出" }}
            {{ instrumentId.split("-")[0] }}
          </NButton>
        </NSpace>
      </template>
    </NDrawerContent>
  </NDrawer>
</template>

<style scoped>
.price-info {
  border-bottom: 1px solid #f0f2f5;
  padding-bottom: 16px;
}

.trade-type-tabs .n-button-group {
  width: 100%;
}

.trade-type-tabs .n-button {
  flex: 1;
}

.quick-quantity-buttons .n-button {
  min-width: 50px;
}

.trade-summary {
  border: 1px solid #e0e0e6;
}

/* 深色模式适配 */
@media (prefers-color-scheme: dark) {
  .trade-summary {
    background-color: #2d2d30;
    border-color: #3c3c41;
  }

  .price-info {
    border-bottom-color: #3c3c41;
  }
}
</style>
