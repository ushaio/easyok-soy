<script setup lang="ts">
import { computed, defineEmits, defineProps, onUnmounted, ref } from 'vue';
import { useMessage } from 'naive-ui';
import CountUp from 'vue-countup-v3';
import type { CountUpOptions } from 'vue-countup-v3';
import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  CiOutlined,
  DeleteOutlined,
  PlusOutlined,
  RetweetOutlined,
  SafetyOutlined,
  SwapOutlined
} from '@vicons/antd';
defineOptions({
  name: 'ExchangeCards'
});

const message = useMessage();

// 定义组件属性
const props = defineProps({
  // 货币符号
  currencySymbol: {
    type: String,
    default: '$'
  },
  // 是否显示资产
  isAssetVisible: {
    type: Boolean,
    default: true
  },
  // 统一的交易所数据
  exchangesData: {
    type: Object as () => Record<string, {
      funding: number;
      trading: number;
      classic?: number;
      earn?: number;
      totalBal: number;
      assetChange: number;
      previousAsset: number;
      assetValue: number;
      previousAssetValue: number;
      updateTime?: string;
      exchangeCode?: string;
      ccy?: string;
      ts?: string;
    }>,
    default: () => ({})
  },
  // 显示添加交易所弹窗
  showAddExchangeDialog: {
    type: Boolean,
    default: false
  }
});

// 计算各交易所的数据
const okxData = computed(() => props.exchangesData.okx || {
  funding: 0,
  trading: 0,
  classic: 0,
  earn: 0,
  totalBal: 0,
  assetChange: 0,
  previousAsset: 0,
  assetValue: 0,
  previousAssetValue: 0
});

const binanceData = computed(() => props.exchangesData.binance || {
  funding: 0,
  trading: 0,
  classic: 0,
  earn: 0,
  totalBal: 0,
  assetChange: 0,
  previousAsset: 0,
  assetValue: 0,
  previousAssetValue: 0
});

// 定义事件
const emit = defineEmits(['delete-exchange', 'show-transfer', 'navigate-to-detail']);

// 自动翻转回去的定时器
let flipBackTimer: number | null = null;

// 卡片翻转状态
const isOkxCardFlipped = ref(false);
const isBinanceCardFlipped = ref(false);

// 定义countup配置项
const countupOptions: CountUpOptions = {
  useEasing: false,
  useGrouping: true,
  separator: ',',
  decimal: '.',
  prefix: '',
  suffix: '',
  enableScrollSpy: false,
  scrollSpyDelay: 0,
  scrollSpyOnce: true
};

// 清除自动翻转定时器
const clearFlipBackTimer = () => {
  if (flipBackTimer) {
    clearTimeout(flipBackTimer);
    flipBackTimer = null;
  }
};

// 启动自动翻转定时器
const startFlipBackTimer = () => {
  // 先清除之前的定时器
  clearFlipBackTimer();

  // 设置新定时器，5秒后自动翻转回去
  flipBackTimer = window.setTimeout(() => {
    isOkxCardFlipped.value = false;
    flipBackTimer = null;
  }, 5000);
};

// 显示划转浮窗
const showTransferModal = (event: Event) => {
  event.stopPropagation();
  // 显示浮窗时重置并暂停自动翻转
  clearFlipBackTimer();
  // 重置翻转状态并暂停计时
  if (!isOkxCardFlipped.value) {
    isOkxCardFlipped.value = true;
  }
  // 发送事件给父组件
  emit('show-transfer');
};

// 删除交易所API接口
const deleteExchangeAPI = (exchangeCode: string) => {
  emit('delete-exchange', exchangeCode);
};

// 跳转到欧易详情页面
const navigateToOkxDetail = () => {
  emit('navigate-to-detail');
};

// 跳转到币安详情页面
const navigateToBinanceDetail = () => {
  // 可以传递交易所类型参数
  emit('navigate-to-detail', 'binance');
};

// 显示币安划转浮窗
const showBinanceTransferModal = (event: Event) => {
  event.stopPropagation();
  // 显示浮窗时重置并暂停自动翻转
  clearFlipBackTimer();
  // 重置翻转状态并暂停计时
  if (!isBinanceCardFlipped.value) {
    isBinanceCardFlipped.value = true;
  }
  // 发送事件给父组件，传递交易所类型
  emit('show-transfer', 'binance');
};

// ===== 添加交易所弹窗相关逻辑 =====
// 添加交易所弹窗相关状态
const addExchangeVisible = ref(false);
const formRef = ref(null);
const exchangeForm = ref({
  exchangeType: null,
  label: '',
  apiKey: '',
  secretKey: '',
  passphrase: '',
  isTestnet: false
});

// 交易所类型选项
const exchangeOptions = [
  { label: '欧易 OKX', value: 'okx' },
  { label: '币安 Binance', value: 'binance' },
  { label: 'Coinbase', value: 'coinbase' },
  { label: '火币 Huobi', value: 'huobi' },
  { label: 'Gate.io', value: 'gate' }
];

// 表单验证规则
const formRules = {
  exchangeType: {
    required: true,
    message: '请选择交易所',
    trigger: 'blur'
  },
  apiKey: {
    required: true,
    message: 'API Key不能为空',
    trigger: 'blur'
  },
  secretKey: {
    required: true,
    message: 'Secret Key不能为空',
    trigger: 'blur'
  }
};

// 打开添加交易所弹窗
const navigateToAddExchange = () => {
  // 重置表单
  exchangeForm.value = {
    exchangeType: null,
    label: '',
    apiKey: '',
    secretKey: '',
    passphrase: '',
    isTestnet: false
  };
  // 显示弹窗
  addExchangeVisible.value = true;
};

// 提交添加交易所表单
const submitExchangeForm = () => {
  if (!formRef.value) return;

  // 模拟表单提交
  console.log('表单提交成功:', exchangeForm.value);
  // 调用API添加交易所
  message.success('添加交易所成功（模拟）');
  addExchangeVisible.value = false;
};

// 组件卸载时清除定时器
onUnmounted(() => {
  clearFlipBackTimer();
});
</script>

<template>
  <NCard :bordered="false" class="exchanges-container">
    <div class="exchange-assets">
      <div class="card-flip-container" :class="{ 'is-flipped': isOkxCardFlipped }">
        <div class="card-flipper" @mouseenter="clearFlipBackTimer" @mouseleave="startFlipBackTimer">
          <!-- 卡片正面 -->
          <NCard class="exchange-card card-front" hoverable>
            <div class="exchange-icon">
              <NIcon size="24">
                <CiOutlined />
              </NIcon>
            </div>
            <div class="exchange-info">
              <div class="exchange-name clickable-area" @click="navigateToOkxDetail">欧易</div>
              <div class="exchange-amount-container">
                <div class="exchange-amount">
                  <span class="currency-symbol">{{ currencySymbol }}</span>
                  <template v-if="isAssetVisible">
                    <CountUp
                      :key="`okx-${okxData.assetValue}-${Date.now()}`"
                      :start-val="okxData.previousAssetValue"
                      :end-val="okxData.assetValue"
                      :decimal-places="2"
                      :duration="1"
                      :options="countupOptions"
                    />
                  </template>
                  <template v-else>
                    <span>******</span>
                  </template>
                </div>
              </div>
              <div class="exchange-trend-container">
                <div class="exchange-trend" :class="[okxData.assetChange >= 0 ? 'positive' : 'negative']">
                  <NIcon size="14">
                    <ArrowUpOutlined v-if="okxData.assetChange >= 0" />
                    <ArrowDownOutlined v-else />
                  </NIcon>
                  {{ Math.abs(okxData.assetChange).toFixed(1) }}%
                </div>
              </div>
            </div>
            <div
              class="flip-button"
              @click.stop="
                isOkxCardFlipped = !isOkxCardFlipped;
                startFlipBackTimer();
              "
              @mouseenter.stop
              @mouseleave.stop
            >
              <NTooltip trigger="hover" placement="top">
                <template #trigger>
                  <NIcon size="16"><RetweetOutlined /></NIcon>
                </template>
                查看钱包详情
              </NTooltip>
            </div>
          </NCard>

          <!-- 卡片背面 -->
          <NCard class="exchange-card card-back" hoverable>
            <div class="card-back-header">
              <div class="exchange-name">钱包详情</div>
              <div class="card-actions">
                <!-- 删除按钮 -->
                <NPopconfirm
                  negative-text="取消"
                  positive-text="确认"
                  @positive-click="deleteExchangeAPI(exchangeCode)"
                >
                  <template #trigger>
                    <NButton class="delete-button" text type="error" size="small" @click.stop>
                      <template #icon>
                        <NIcon><DeleteOutlined /></NIcon>
                      </template>
                      删除
                    </NButton>
                  </template>
                  确定要删除欧易交易所接口吗？此操作不可恢复。
                </NPopconfirm>

                <!-- 翻转按钮 -->
                <div
                  class="flip-button"
                  @click.stop="
                    isOkxCardFlipped = !isOkxCardFlipped;
                    clearFlipBackTimer();
                  "
                  @mouseenter.stop
                  @mouseleave.stop
                >
                  <NTooltip trigger="hover" placement="top">
                    <template #trigger>
                      <NIcon size="16"><RetweetOutlined /></NIcon>
                    </template>
                    返回
                  </NTooltip>
                </div>
              </div>
            </div>

            <div class="wallet-details-compact">
              <!-- 资金账户 -->
              <div class="wallet-row">
                <div class="wallet-label">资金账户：</div>
                <div v-if="isAssetVisible" class="wallet-value">{{ currencySymbol }}{{ okxData.funding.toFixed(2) }}</div>
                <div v-else class="wallet-value">******</div>
              </div>

              <!-- 划转按钮 -->
              <div class="transfer-row">
                <NTooltip trigger="hover" placement="right">
                  <template #trigger>
                    <div class="transfer-icon-wrapper" @click.stop="showTransferModal">
                      <NIcon size="16" class="transfer-icon-small">
                        <SwapOutlined />
                      </NIcon>
                    </div>
                  </template>
                  划转
                </NTooltip>
              </div>

              <!-- 交易账户 -->
              <div class="wallet-row">
                <div class="wallet-label">交易账户：</div>
                <div v-if="isAssetVisible" class="wallet-value">{{ currencySymbol }}{{ okxData.trading.toFixed(2) }}</div>
                <div v-else class="wallet-value">******</div>
              </div>
            </div>
          </NCard>
        </div>
      </div>

      <div class="card-flip-container" :class="{ 'is-flipped': isBinanceCardFlipped }">
        <div class="card-flipper" @mouseenter="clearFlipBackTimer" @mouseleave="startFlipBackTimer">
          <!-- 币安卡片正面 -->
          <NCard class="exchange-card card-front" hoverable>
            <div class="exchange-icon binance-icon">
              <NIcon size="24">
                <CiOutlined />
              </NIcon>
            </div>
            <div class="exchange-info">
              <div class="exchange-name clickable-area" @click="navigateToBinanceDetail">币安</div>
              <div class="exchange-amount-container">
                <div class="exchange-amount">
                  <span class="currency-symbol">{{ currencySymbol }}</span>
                  <template v-if="isAssetVisible">
                    <CountUp
                      :key="`binance-${binanceData.assetValue}-${Date.now()}`"
                      :start-val="binanceData.previousAssetValue"
                      :end-val="binanceData.assetValue"
                      :decimal-places="2"
                      :duration="1"
                      :options="countupOptions"
                    />
                  </template>
                  <template v-else>
                    <span>******</span>
                  </template>
                </div>
              </div>
              <div class="exchange-trend-container">
                <div class="exchange-trend" :class="[binanceData.assetChange >= 0 ? 'positive' : 'negative']">
                  <NIcon size="14">
                    <ArrowUpOutlined v-if="binanceData.assetChange >= 0" />
                    <ArrowDownOutlined v-else />
                  </NIcon>
                  {{ Math.abs(binanceData.assetChange).toFixed(1) }}%
                </div>
              </div>
            </div>
            <div
              class="flip-button"
              @click.stop="
                isBinanceCardFlipped = !isBinanceCardFlipped;
                startFlipBackTimer();
              "
              @mouseenter.stop
              @mouseleave.stop
            >
              <NTooltip trigger="hover" placement="top">
                <template #trigger>
                  <NIcon size="16"><RetweetOutlined /></NIcon>
                </template>
                查看钱包详情
              </NTooltip>
            </div>
          </NCard>

          <!-- 币安卡片背面 -->
          <NCard class="exchange-card card-back" hoverable>
            <div class="card-back-header">
              <div class="exchange-name">钱包详情</div>
              <div class="card-actions">
                <!-- 删除按钮 -->
                <NPopconfirm
                  negative-text="取消"
                  positive-text="确认"
                  @positive-click="deleteExchangeAPI('binance')"
                >
                  <template #trigger>
                    <NButton class="delete-button" text type="error" size="small" @click.stop>
                      <template #icon>
                        <NIcon><DeleteOutlined /></NIcon>
                      </template>
                      删除
                    </NButton>
                  </template>
                  确定要删除币安交易所接口吗？此操作不可恢复。
                </NPopconfirm>

                <!-- 翻转按钮 -->
                <div
                  class="flip-button"
                  @click.stop="
                    isBinanceCardFlipped = !isBinanceCardFlipped;
                    clearFlipBackTimer();
                  "
                  @mouseenter.stop
                  @mouseleave.stop
                >
                  <NTooltip trigger="hover" placement="top">
                    <template #trigger>
                      <NIcon size="16"><RetweetOutlined /></NIcon>
                    </template>
                    返回
                  </NTooltip>
                </div>
              </div>
            </div>

            <div class="wallet-details-compact">
              <!-- 资金账户 -->
              <div class="wallet-row">
                <div class="wallet-label">现货账户：</div>
                <div v-if="isAssetVisible" class="wallet-value">{{ currencySymbol }}{{ binanceData.funding.toFixed(2) }}</div>
                <div v-else class="wallet-value">******</div>
              </div>

              <!-- 划转按钮 -->
              <div class="transfer-row">
                <NTooltip trigger="hover" placement="right">
                  <template #trigger>
                    <div class="transfer-icon-wrapper" @click.stop="showBinanceTransferModal">
                      <NIcon size="16" class="transfer-icon-small">
                        <SwapOutlined />
                      </NIcon>
                    </div>
                  </template>
                  划转
                </NTooltip>
              </div>

              <!-- 合约账户 -->
              <div class="wallet-row">
                <div class="wallet-label">合约账户：</div>
                <div v-if="isAssetVisible" class="wallet-value">{{ currencySymbol }}{{ binanceData.trading.toFixed(2) }}</div>
                <div v-else class="wallet-value">******</div>
              </div>
            </div>
          </NCard>
        </div>
      </div>

      <div class="card-flip-container">
        <div class="card-flipper">
          <NCard class="exchange-card coming-soon-card card-front" hoverable>
            <div class="exchange-icon coinbase-icon">
              <span class="coinbase-logo">C</span>
            </div>
            <div class="exchange-info">
              <div class="exchange-name">Coinbase</div>
              <div class="exchange-status">
                <NTag type="info" size="small">开发中</NTag>
              </div>
              <div class="coming-soon">敬请期待</div>
            </div>
          </NCard>
        </div>
      </div>

      <!-- 添加交易所卡片 -->
      <div class="card-flip-container">
        <div class="card-flipper">
          <NCard class="exchange-card card-front add-exchange-card" hoverable @click="navigateToAddExchange">
            <div class="add-exchange-content">
              <div class="add-exchange-icon">
                <NIcon size="28">
                  <PlusOutlined />
                </NIcon>
              </div>
              <div class="add-exchange-text">添加交易所</div>
            </div>
          </NCard>
        </div>
      </div>
    </div>
  </NCard>

  <!-- 添加交易所弹窗 -->
  <NModal
    v-model:show="addExchangeVisible"
    title="添加交易所"
    preset="card"
    style="width: 600px"
    :mask-closable="false"
  >
    <NForm
      ref="formRef"
      :model="exchangeForm"
      :rules="formRules"
      label-placement="left"
      label-width="100px"
      require-mark-placement="right-hanging"
    >
      <NFormItem label="交易所" path="exchangeType">
        <NSelect v-model:value="exchangeForm.exchangeType" placeholder="请选择交易所" :options="exchangeOptions" />
      </NFormItem>

      <NFormItem label="备注名称" path="label">
        <NInput v-model:value="exchangeForm.label" placeholder="输入备注名称，方便您区分多个账户" />
      </NFormItem>

      <NFormItem label="API Key" path="apiKey">
        <NInput
          v-model:value="exchangeForm.apiKey"
          placeholder="请输入API Key"
          type="password"
          show-password-on="click"
        />
      </NFormItem>

      <NFormItem label="Secret Key" path="secretKey">
        <NInput
          v-model:value="exchangeForm.secretKey"
          placeholder="请输入Secret Key"
          type="password"
          show-password-on="click"
        />
      </NFormItem>

      <NFormItem label="passphrase" path="passphrase">
        <NInput
          v-model:value="exchangeForm.passphrase"
          placeholder="仅欧易(OKX)需要输入"
          type="password"
          show-password-on="click"
        />
        <template #help>
          <span class="form-help-text">仅欧易(OKX)交易所需要填写此项</span>
        </template>
      </NFormItem>

      <NFormItem path="isTestnet">
        <NCheckbox v-model:checked="exchangeForm.isTestnet">使用测试网络</NCheckbox>
        <template #help>
          <span class="form-help-text">勾选此项将使用测试网络，适用于API调试</span>
        </template>
      </NFormItem>

      <NSpace justify="end" class="form-buttons">
        <NButton @click="addExchangeVisible = false">取消</NButton>
        <NButton type="primary" :loading="false" @click="submitExchangeForm">添加</NButton>
      </NSpace>
    </NForm>

    <template #footer>
      <div class="form-footer-tips">
        <NIcon class="security-icon"><SafetyOutlined /></NIcon>
        您的API密钥在本地安全加密存储，如您不使用交易功能，请使用只读权限API
      </div>
    </template>
  </NModal>
</template>

<style scoped>
/* 交易所资产卡片样式 */
.exchanges-container {
  padding: 0;
}

.exchanges-container .n-card__content {
  padding: 16px;
}

.exchange-assets {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.exchange-card {
  flex: 1;
  position: relative;
  padding: 16px;
  height: 100%;
  display: flex;
  flex-direction: column;
  transition: box-shadow 0.2s;
}

.card-front:hover,
.card-back:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* 确保卡片翻转时不应用hover效果 */
.card-flip-container.is-flipped .card-front:hover,
.card-flip-container:not(.is-flipped) .card-back:hover {
  box-shadow: none;
}

.exchange-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: rgba(51, 136, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
}

.binance-icon {
  background-color: rgba(247, 181, 0, 0.1);
}

.coinbase-icon {
  background-color: rgba(0, 179, 123, 0.1);
}

.coinbase-logo {
  font-weight: bold;
  color: #00b37b;
}

.exchange-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.exchange-name {
  font-size: 15px;
  font-weight: bold;
  margin-bottom: 6px;
}

.clickable-area {
  cursor: pointer;
  padding: 2px 4px;
  border-radius: 4px;
  transition: background-color 0.2s;
  display: inline-block;
}

.clickable-area:hover {
  background-color: rgba(51, 136, 255, 0.1);
}

.exchange-amount-container {
  height: 26px;
}

.exchange-amount {
  font-size: 20px;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  white-space: nowrap;
  min-height: 26px;
  width: 140px;
  font-family: 'Roboto Mono', monospace;
}

.exchange-trend-container {
  height: 20px;
}

.exchange-trend {
  display: flex;
  align-items: center;
  font-size: 14px;
}

.currency-symbol {
  display: inline-block;
  margin-right: 2px;
}

.positive {
  color: var(--success-color);
}

.negative {
  color: var(--error-color);
}

/* 钱包详情样式 */
.wallet-details {
  display: flex;
  flex-wrap: wrap;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--divider-color);
}

.wallet-detail-item {
  flex: 1;
  min-width: 120px;
  padding: 8px 12px;
}

.wallet-name {
  font-size: 13px;
  color: var(--text-color-3);
  margin-bottom: 4px;
}

.wallet-amount {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-color);
  font-family: 'Roboto Mono', monospace;
}

/* 卡片翻转效果 */
.card-flip-container {
  perspective: 1000px;
  margin-bottom: 16px;
  height: 220px; /* 确保容器高度固定，防止翻转时高度变化 */
}

.card-flipper {
  position: relative;
  width: 100%;
  height: 100%;
  transition: transform 0.8s;
  transform-style: preserve-3d;
  transform-origin: center center;
}

.card-flip-container.is-flipped .card-flipper {
  transform: rotateY(180deg);
}

.card-front,
.card-back {
  width: 100%;
  height: 100%;
  backface-visibility: hidden;
  position: absolute;
  top: 0;
  left: 0;
  box-sizing: border-box;
}

.card-front {
  z-index: 2;
  transform: rotateY(0deg);
}

.card-back {
  transform: rotateY(180deg);
  min-height: 220px;
  max-height: 220px;
  overflow: hidden;
}

.flip-button {
  position: absolute;
  top: 16px;
  right: 16px;
  cursor: pointer;
  z-index: 10;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: rgba(0, 0, 0, 0.05);
  transition: background-color 0.3s;
}

.flip-button:hover {
  background-color: rgba(0, 0, 0, 0.1);
}

.card-back-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 6px;
  padding-top: 4px;
  border-bottom: 1px solid var(--divider-color);
  margin-bottom: 8px;
}

.card-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.delete-button {
  margin-right: 5px;
  border-radius: 4px;
  padding: 0 4px;
  height: 22px;
  font-size: 12px;
}

.delete-button:hover {
  background-color: rgba(245, 63, 63, 0.1);
}

.card-back-content {
  margin-top: 0;
  padding-top: 0;
  border-top: none;
}

.wallet-summary {
  text-align: center;
  margin-bottom: 20px;
  padding: 16px;
  background-color: rgba(51, 136, 255, 0.05);
  border-radius: 8px;
}

.wallet-summary-title {
  font-size: 14px;
  color: var(--text-color-3);
  margin-bottom: 8px;
}

.wallet-summary-amount {
  font-size: 24px;
  font-weight: bold;
  color: var(--text-color);
  font-family: 'Roboto Mono', monospace;
}

.wallet-details-compact {
  padding: 8px 12px;
  font-family: 'Roboto Mono', monospace;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
  text-align: left;
  margin-left: 10px;
}

.wallet-row {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 4px;
}

.wallet-label {
  font-size: 13px;
  color: var(--text-color-2);
  font-weight: 500;
}

.wallet-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-color);
  text-align: left;
}

.transfer-row {
  display: flex;
  justify-content: center;
  margin: 4px 0;
}

.transfer-icon-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background-color: rgba(51, 136, 255, 0.1);
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid transparent;
}

.transfer-icon-wrapper:hover {
  background-color: rgba(51, 136, 255, 0.2);
  border: 1px solid rgba(51, 136, 255, 0.3);
  transform: scale(1.05);
}

.transfer-icon-small {
  color: var(--primary-color);
  transition: transform 0.3s;
}

.transfer-icon-wrapper:hover .transfer-icon-small {
  transform: rotate(180deg);
}

/* 开发中卡片样式 */
.coming-soon-card {
  background-color: rgba(245, 245, 245, 0.5);
  min-height: 180px; /* 确保与欧易卡片高度一致 */
}

.exchange-status {
  margin: 6px 0;
}

.coming-soon {
  font-size: 16px;
  color: var(--text-color-3);
  margin-top: 20px;
  margin-bottom: 10px;
  font-style: italic;
}

/* 添加交易所卡片样式 */
.add-exchange-card {
  background-color: rgba(240, 240, 240, 0.4);
  border: 1px dashed #ccc;
  min-height: 180px;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: all 0.3s;
}

.add-exchange-card:hover {
  background-color: rgba(230, 230, 230, 0.6);
  border-color: #aaa;
}

.add-exchange-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.add-exchange-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: rgba(51, 136, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
  color: var(--primary-color);
}

.add-exchange-text {
  font-size: 16px;
  color: var(--text-color-2);
  font-weight: 500;
}

/* 响应式调整 */
@media screen and (max-width: 768px) {
  .exchange-assets {
    grid-template-columns: repeat(auto-fill, minmax(100%, 1fr));
  }
}

/* 添加交易所表单样式 */
.form-help-text {
  font-size: 12px;
  color: var(--text-color-3);
}

.form-buttons {
  margin-top: 20px;
}

.form-footer-tips {
  display: flex;
  align-items: center;
  font-size: 13px;
  color: var(--text-color-3);
  padding: 12px 24px;
  background-color: rgba(240, 240, 240, 0.5);
  border-radius: 4px;
}

.security-icon {
  color: var(--success-color);
  margin-right: 8px;
  font-size: 16px;
}
</style>
