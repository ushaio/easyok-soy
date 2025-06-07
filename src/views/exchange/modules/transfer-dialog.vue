<!-- 资金划转Dialog -->
<template>
  <n-modal
    v-model:show="localShow"
    :title="title"
    preset="card"
    style="width: 400px"
    :mask-closable="false"
    @close="onClose"
  >
    <div class="transfer-direction-container">
      <div
        class="account-block"
        :class="{ 'active-account': transferForm.from === 'funding' }"
      >
        <div class="account-name">资金账户</div>
        <div class="account-balance" v-if="!hideAsset">
          {{ currencySymbol }}{{ getAccountBalance('funding').toFixed(2) }}
        </div>
        <div class="account-balance" v-else>******</div>
      </div>
      
      <div class="direction-arrow-container">
        <n-button 
          quaternary 
          class="direction-toggle" 
          @click="switchDirection"
        >
          <n-icon size="24" class="direction-icon">
            <arrow-right-outlined v-if="transferForm.from === 'funding'" />
            <arrow-left-outlined v-else />
          </n-icon>
        </n-button>
        <div class="direction-label">
          {{ transferForm.from === "funding" ? "转出" : "转入" }}
        </div>
      </div>
      
      <div
        class="account-block"
        :class="{ 'active-account': ['trading', 'trade'].includes(transferForm.from) }"
      >
        <div class="account-name">交易账户</div>
        <div class="account-balance" v-if="!hideAsset">
          {{ currencySymbol }}{{ getAccountBalance('trading').toFixed(2) }}
        </div>
        <div class="account-balance" v-else>******</div>
      </div>
    </div>
      
    <div class="amount-input-container">
      <div class="amount-label">划转金额 <span class="currency-tag">{{ transferForm.currency }}</span></div>
      <div class="amount-input-group">
        <n-input-number
          v-model:value="transferForm.amount"
          placeholder="请输入划转金额"
          :min="0"
          style="width: 100%"
        >
          <template #prefix>{{ currencySymbol }}</template>
        </n-input-number>
        
        <div class="amount-actions">
          <n-button 
            text 
            type="primary" 
            size="small" 
            @click="setMaxAmount"
          >全部</n-button>
        </div>
      </div>
      
      <div class="amount-hint">
        <n-icon size="14" color="#2080f0"><info-outlined /></n-icon>
        <span>
          可用额度: {{ currencySymbol }}{{ maxAvailableAmount.toFixed(2) }}
        </span>
      </div>
    </div>
    
    <div class="transfer-button-group">
      <n-button @click="onCancel">取消</n-button>
      <n-button
        type="primary"
        @click="confirmTransfer"
        :loading="transferLoading"
        :disabled="!transferForm.amount || transferForm.amount <= 0"
      >
        确认划转
      </n-button>
    </div>
  </n-modal>
</template>

<script setup lang="ts">
import { ref, defineProps, defineEmits, computed, watch } from 'vue'
import { 
  NModal, 
  NButton, 
  NIcon, 
  NInputNumber,
  useMessage
} from 'naive-ui'
import { 
  InfoOutlined, 
  ArrowRightOutlined, 
  ArrowLeftOutlined 
} from '@vicons/antd'

const message = useMessage()

// 定义组件属性
const props = defineProps({
  // 显示控制
  show: {
    type: Boolean,
    default: false
  },
  // 对话框标题
  title: {
    type: String,
    default: '资金划转'
  },
  // 交易所代码
  exchangeCode: {
    type: String,
    default: 'okx'
  },
  // 账户数据
  accountData: {
    type: Object,
    default: () => ({
      trading: { balance: 0 },
      funding: { balance: 0 }
    })
  },
  // 隐藏资产
  hideAsset: {
    type: Boolean,
    default: false
  },
  // 币种符号
  currencySymbol: {
    type: String,
    default: '$'
  },
  // 默认划转来源
  transferSource: {
    type: String,
    default: 'funding' // 默认从资金账户转出
  },
  // 默认划转金额
  initialAmount: {
    type: Number,
    default: 0
  },
  // 默认划转币种
  initialCurrency: {
    type: String,
    default: 'USDT'
  }
})

// 定义事件
const emit = defineEmits(['update:show', 'success', 'cancel'])

// 创建本地状态来代理show prop
const localShow = computed({
  get: () => props.show,
  set: (value) => {
    emit('update:show', value)
  }
})

// 统一处理account类型
const normalizeAccountType = (type: string): string => {
  // 将'trade'标准化为'trading'用于内部处理
  if (type === 'trade') return 'trading';
  return type;
}

// 获取相反的账户类型
const getOppositeAccountType = (type: string): string => {
  const normalized = normalizeAccountType(type);
  return normalized === 'funding' ? 'trading' : 'funding';
}

// 转账表单
const transferForm = ref({
  from: normalizeAccountType(props.transferSource), // 标准化内部账户类型
  to: getOppositeAccountType(props.transferSource),
  amount: props.initialAmount > 0 ? props.initialAmount : null,
  currency: props.initialCurrency || 'USDT' // 添加币种属性
})

// 最大可划转金额
const maxAvailableAmount = computed(() => {
  return getAccountBalance(transferForm.value.from)
})

// 加载状态
const transferLoading = ref(false)

// 获取账户余额
const getAccountBalance = (accountType: string) => {
  // 使用标准映射函数将内部账户类型转换为API类型
  const mappedType = mapToApiAccountType(accountType);
  
  // 防御性编程，确保accountData存在且有对应账户
  if (props.accountData && props.accountData[mappedType]) {
    return props.accountData[mappedType].balance || 0;
  }
  return 0;
}

// 设置最大可划转金额
const setMaxAmount = () => {
  if (maxAvailableAmount.value > 0) {
    transferForm.value.amount = maxAvailableAmount.value
  }
}

// 切换划转方向
const switchDirection = () => {
  const temp = transferForm.value.from
  transferForm.value.from = transferForm.value.to
  transferForm.value.to = temp
}

// 将内部账户类型转换为API需要的格式
const mapToApiAccountType = (type: string): string => {
  // 'trading' -> 'trade'，其他保持不变
  return type === 'trading' ? 'trade' : type;
}

// 确认划转
const confirmTransfer = async () => {
  if (!transferForm.value.amount || transferForm.value.amount <= 0) {
    message.warning('请输入有效的划转金额')
    return
  }
  
  if (transferForm.value.amount > maxAvailableAmount.value) {
    message.warning('划转金额不能超过可用余额')
    return
  }
  
  try {
    transferLoading.value = true
    
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 800))
    
    // 转换内部账户类型为API所需格式
    const mappedFrom = mapToApiAccountType(transferForm.value.from);
    const mappedTo = mapToApiAccountType(transferForm.value.to);
    
    message.success('划转成功')
    emit('success', {
      exchange: props.exchangeCode,
      from: mappedFrom,
      to: mappedTo,
      amount: transferForm.value.amount,
      currency: transferForm.value.currency
    })
    
    onClose()
  } catch (error) {
    message.error('划转失败，请稍后重试')
    console.error('划转失败:', error)
  } finally {
    transferLoading.value = false
  }
}

// 关闭对话框
const onClose = () => {
  localShow.value = false
  emit('cancel')
}

// 取消划转
const onCancel = () => {
  localShow.value = false
  emit('cancel')
}

// 初始化
watch(() => props.show, (newShow) => {
  if (newShow) {
    // 无论从哪个页面进入，资金账户始终为默认转出账户
    // 如果传入的transferSource不是funding，则强制修改为funding
    const defaultSource = 'funding';
    
    // 默认从资金账户转出到交易账户
    transferForm.value.from = defaultSource;
    transferForm.value.to = 'trading';
    
    // 如果传入了不同的来源参数，使用传入的参数
    if (props.transferSource) {
      transferForm.value.from = normalizeAccountType(props.transferSource);
      transferForm.value.to = getOppositeAccountType(props.transferSource);
    }
    
    // 设置初始金额
    if (props.initialAmount > 0) {
      transferForm.value.amount = props.initialAmount;
    } else {
      transferForm.value.amount = null;
    }
    
    // 设置币种
    if (props.initialCurrency) {
      transferForm.value.currency = props.initialCurrency;
    }
  }
})

// 监听转出账户变化
watch(() => props.transferSource, (newSource) => {
  // 只有在新值不为空时才应用
  if (newSource) {
    transferForm.value.from = normalizeAccountType(newSource);
    transferForm.value.to = getOppositeAccountType(newSource);
  }
})
</script>

<script lang="ts">
export default {
  name: 'TransferDialog'
}
</script>

<style scoped>
/* 划转浮窗样式 */
.transfer-direction-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  gap: 5px;
}

.account-block {
  flex: 1;
  padding: 12px;
  background-color: rgba(245, 245, 245, 0.5);
  border-radius: 6px;
  text-align: center;
  transition: all 0.2s ease;
  border: 1px solid transparent;
}

.active-account {
  background-color: rgba(51, 136, 255, 0.1);
  border-color: rgba(51, 136, 255, 0.3);
}

.account-name {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 8px;
  color: var(--text-color-2);
}

.account-balance {
  font-size: 16px;
  font-weight: bold;
}

.direction-arrow-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 5px;
}

.direction-toggle {
  cursor: pointer;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
  transition: transform 0.3s;
}

.direction-icon {
  color: var(--primary-color);
}

.direction-label {
  font-size: 12px;
  color: var(--text-color-3);
}

.amount-input-container {
  margin: 20px 0;
}

.amount-label {
  font-size: 14px;
  margin-bottom: 8px;
  font-weight: 500;
}

.currency-tag {
  color: var(--primary-color);
  font-size: 13px;
  margin-left: 4px;
}

.amount-input-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.amount-actions {
  white-space: nowrap;
}

.amount-hint {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 8px;
  font-size: 12px;
  color: var(--text-color-3);
}

.transfer-button-group {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 20px;
}
</style>
