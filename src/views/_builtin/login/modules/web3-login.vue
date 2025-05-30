<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useLoading } from '@sa/hooks';
import { useAuthStore } from '@/store/modules/auth';
import { useRouterPush } from '@/hooks/common/router';
import { fetchWalletNonce, fetchWeb3Login, fetchCheckWalletRegistered } from '@/service/api/auth';
import { $t } from '@/locales';

defineOptions({
  name: 'Web3Login'
});

const authStore = useAuthStore();
const { toggleLoginModule } = useRouterPush();
const { loading: connectLoading, startLoading: startConnectLoading, endLoading: endConnectLoading } = useLoading();
const { loading: loginLoading, startLoading: startLoginLoading, endLoading: endLoginLoading } = useLoading();

// 钱包状态
const isConnected = ref(false);
const walletAddress = ref('');
const walletProvider = ref<any>(null);
const isRegistered = ref<boolean | null>(null);
const lastError = ref('');

// 检查OKX钱包是否安装
const isOkxWalletInstalled = computed(() => {
  return !!(window as any).okxwallet || !!(window as any).okxwallet?.ethereum;
});

// 获取OKX钱包提供者
const getOkxProvider = () => {
  const okx = (window as any).okxwallet;
  if (okx) {
    return okx.ethereum || okx;
  }
  return null;
};

// 格式化钱包地址显示
const formattedAddress = computed(() => {
  if (!walletAddress.value) return '';
  return `${walletAddress.value.slice(0, 6)}...${walletAddress.value.slice(-4)}`;
});

// 获取登录状态文本
const loginStatusText = computed(() => {
  if (!isConnected.value) return '连接钱包开始登录';
  if (isRegistered.value === null) return '检查注册状态中...';
  if (isRegistered.value) return '欢迎回来，点击登录';
  return '首次登录将自动注册账户';
});

// 检查钱包是否已注册
async function checkWalletRegistered(address: string) {
  try {
    const { data, error } = await fetchCheckWalletRegistered(address);
    if (!error) {
      isRegistered.value = data;
    }
  } catch (error) {
    console.warn('检查注册状态失败:', error);
    isRegistered.value = null;
  }
}

// 连接OKX钱包
async function connectOkxWallet() {
  if (!isOkxWalletInstalled.value) {
    const errorMsg = '请安装OKX钱包插件';
    lastError.value = errorMsg;
    window.$message?.error(errorMsg);
    return;
  }

  startConnectLoading();
  lastError.value = '';
  
  try {
    const provider = getOkxProvider();
    if (!provider) {
      throw new Error('无法获取钱包提供者');
    }

    let accounts;
    try {
      accounts = await provider.request({
        method: 'eth_requestAccounts'
      });
    } catch (error) {
      try {
        accounts = await provider.enable();
      } catch (error2) {
        if (provider.isOkxWallet) {
          accounts = await provider.connect();
        } else {
          throw error2;
        }
      }
    }
    
    if (accounts && accounts.length > 0) {
      const address = accounts[0];
      walletAddress.value = address;
      walletProvider.value = provider;
      isConnected.value = true;
      
      // 检查钱包是否已注册
      await checkWalletRegistered(address);
      
      window.$message?.success('钱包连接成功');
    } else {
      throw new Error('未获取到钱包账户');
    }
  } catch (error: any) {
    console.error('连接钱包失败:', error);
    let errorMsg = '连接失败';
    
    if (error.code === 4001) {
      errorMsg = '用户拒绝连接钱包';
    } else if (error.code === -32002) {
      errorMsg = '钱包连接请求待处理，请检查钱包';
    } else if (error.message) {
      errorMsg = error.message;
    }
    
    lastError.value = errorMsg;
    window.$message?.error(errorMsg);
  } finally {
    endConnectLoading();
  }
}

// 处理登录
async function handleLogin() {
  if (!isConnected.value || !walletAddress.value) {
    const errorMsg = '请先连接钱包';
    lastError.value = errorMsg;
    window.$message?.error(errorMsg);
    return;
  }

  startLoginLoading();
  lastError.value = '';

  try {
    // 1. 获取nonce
    window.$message?.loading('获取登录凭证中...', { duration: 2000 });
    const { data: nonceData, error: nonceError } = await fetchWalletNonce(walletAddress.value);
    if (nonceError) {
      throw new Error('获取登录凭证失败: ' + nonceError);
    }

    // 2. 生成签名消息
    const message = nonceData.message;
    
    window.$message?.info('请在钱包中签名以完成身份验证');
    
    // 3. 请求用户签名
    const signature = await walletProvider.value.request({
      method: 'personal_sign',
      params: [message, walletAddress.value]
    });

    // 4. 构建登录数据
    const loginData: Api.Auth.Web3LoginForm = {
      walletAddress: walletAddress.value,
      signature,
      message,
      nonce: nonceData.nonce,
      tenantId: '000000',
      clientId: 'e5cd7e4891bf95d1d19206ce24a7b32e',
      grantType: 'web3'
    };

    // 5. 调用后端验证并登录
    window.$message?.loading('验证签名并登录中...', { duration: 3000 });
    await authStore.web3Login(loginData);
    
    const successMsg = isRegistered.value ? '登录成功！' : '注册并登录成功！';
    window.$message?.success(successMsg);

  } catch (error: any) {
    console.error('Web3登录失败:', error);
    let errorMsg = '登录失败';
    
    if (error.code === 4001) {
      errorMsg = '用户拒绝签名，登录已取消';
    } else if (error.message) {
      errorMsg = error.message;
    }
    
    lastError.value = errorMsg;
    window.$message?.error(errorMsg);
  } finally {
    endLoginLoading();
  }
}

// 断开连接
function disconnect() {
  isConnected.value = false;
  walletAddress.value = '';
  walletProvider.value = null;
  isRegistered.value = null;
  lastError.value = '';
  window.$message?.info('已断开钱包连接');
}

// 重试连接
function retryConnect() {
  lastError.value = '';
  connectOkxWallet();
}

// 监听账户变化
function handleAccountsChanged(accounts: string[]) {
  if (accounts.length === 0) {
    disconnect();
  } else {
    const newAddress = accounts[0];
    walletAddress.value = newAddress;
    isRegistered.value = null;
    checkWalletRegistered(newAddress);
    window.$message?.info('已切换到新账户');
  }
}

// 监听网络变化
function handleChainChanged(chainId: string) {
  console.log('网络已切换:', chainId);
  window.$message?.info('网络已切换');
}

// 页面加载时检查是否已连接
onMounted(async () => {
  if (isOkxWalletInstalled.value) {
    try {
      const provider = getOkxProvider();
      if (provider) {
        // 检查是否已连接
        const accounts = await provider.request({
          method: 'eth_accounts'
        });
        
        if (accounts && accounts.length > 0) {
          walletAddress.value = accounts[0];
          walletProvider.value = provider;
          isConnected.value = true;
          await checkWalletRegistered(accounts[0]);
        }

        // 添加事件监听
        if (provider.on) {
          provider.on('accountsChanged', handleAccountsChanged);
          provider.on('chainChanged', handleChainChanged);
        }
      }
    } catch (error) {
      console.error('检查钱包连接状态失败:', error);
    }
  }
});

// 组件卸载时移除事件监听
onUnmounted(() => {
  if (walletProvider.value && walletProvider.value.removeListener) {
    walletProvider.value.removeListener('accountsChanged', handleAccountsChanged);
    walletProvider.value.removeListener('chainChanged', handleChainChanged);
  }
});

// 打开OKX钱包安装页面
function openOkxWalletInstall() {
  window.open('https://www.okx.com/web3', '_blank');
}
</script>

<template>
  <div class="w-full">
    <!-- 未安装钱包提示 -->
    <div v-if="!isOkxWalletInstalled" class="text-center">
      <div class="mb-16px">
        <NIcon size="64" class="text-warning">
          <div class="i-mdi-wallet-outline" />
        </NIcon>
      </div>
      <p class="mb-16px text-16px font-medium">需要安装钱包插件</p>
      <p class="mb-24px text-14px text-gray-600">
        请安装OKX钱包插件以使用Web3登录功能
      </p>
      <NButton type="primary" block @click="openOkxWalletInstall">
        <template #icon>
          <NIcon>
            <div class="i-mdi-download" />
          </NIcon>
        </template>
        安装OKX钱包
      </NButton>
    </div>

    <!-- 钱包连接界面 -->
    <div v-else>
      <!-- 未连接状态 -->
      <div v-if="!isConnected" class="text-center">
        <div class="mb-16px">
          <NIcon size="64" class="text-primary">
            <div class="i-mdi-wallet" />
          </NIcon>
        </div>
        <p class="mb-8px text-16px font-medium">连接钱包开始登录</p>
        <p class="mb-24px text-14px text-gray-600">
          连接钱包后可进行签名验证登录
        </p>
        
        <!-- 错误提示 -->
        <div v-if="lastError" class="mb-16px p-12px bg-red-50 rd-8px border border-red-200">
          <p class="text-14px text-red-600">{{ lastError }}</p>
          <NButton text type="primary" size="small" class="mt-8px" @click="retryConnect">
            重试连接
          </NButton>
        </div>
        
        <NSpace vertical :size="12">
          <NButton 
            type="primary" 
            size="large" 
            block 
            :loading="connectLoading"
            @click="connectOkxWallet"
          >
            <template #icon>
              <NIcon>
                <div class="i-simple-icons-okx" />
              </NIcon>
            </template>
            {{ connectLoading ? '连接中...' : '连接OKX钱包' }}
          </NButton>
        </NSpace>
      </div>

      <!-- 已连接状态 -->
      <div v-else class="text-center">
        <div class="mb-16px">
          <NIcon size="64" class="text-success">
            <div class="i-mdi-check-circle" />
          </NIcon>
        </div>
        
        <p class="mb-8px text-16px font-medium text-success">
          钱包连接成功
        </p>
        
        <!-- 钱包地址信息 -->
        <div class="mb-16px p-12px bg-gray-50 rd-8px">
          <p class="mb-4px text-12px text-gray-600">钱包地址</p>
          <p class="text-14px font-mono break-all">{{ formattedAddress }}</p>
        </div>

        <!-- 注册状态提示 -->
        <div class="mb-16px">
          <div v-if="isRegistered === null" class="flex items-center justify-center gap-8px">
            <NIcon class="animate-spin">
              <div class="i-mdi-loading" />
            </NIcon>
            <span class="text-14px text-gray-600">检查账户状态中...</span>
          </div>
          <div v-else-if="isRegistered" class="p-8px bg-blue-50 rd-8px">
            <p class="text-14px text-blue-600">
              <NIcon class="mr-4px">
                <div class="i-mdi-account-check" />
              </NIcon>
              欢迎回来！点击登录继续
            </p>
          </div>
          <div v-else class="p-8px bg-green-50 rd-8px">
            <p class="text-14px text-green-600">
              <NIcon class="mr-4px">
                <div class="i-mdi-account-plus" />
              </NIcon>
              首次登录将自动注册账户
            </p>
          </div>
        </div>

        <!-- 错误提示 -->
        <div v-if="lastError" class="mb-16px p-12px bg-red-50 rd-8px border border-red-200">
          <p class="text-14px text-red-600">{{ lastError }}</p>
        </div>

        <NSpace vertical :size="12">
          <NButton 
            type="primary" 
            size="large" 
            block 
            :loading="loginLoading"
            :disabled="isRegistered === null"
            @click="handleLogin"
          >
            <template #icon>
              <NIcon>
                <div class="i-mdi-signature" />
              </NIcon>
            </template>
            {{ loginLoading ? '登录中...' : (isRegistered ? '签名登录' : '签名注册') }}
          </NButton>
          
          <NButton size="large" block @click="disconnect">
            <template #icon>
              <NIcon>
                <div class="i-mdi-wallet-outline" />
              </NIcon>
            </template>
            断开连接
          </NButton>
        </NSpace>
      </div>
    </div>

    <!-- 返回其他登录方式 -->
    <div class="mt-24px text-center">
      <NButton text @click="toggleLoginModule('pwd-login')">
        <template #icon>
          <NIcon>
            <div class="i-mdi-arrow-left" />
          </NIcon>
        </template>
        返回密码登录
      </NButton>
    </div>
  </div>
</template>

<style scoped>
.i-mdi-wallet-outline,
.i-mdi-wallet,
.i-simple-icons-okx,
.i-mdi-download,
.i-mdi-check-circle,
.i-mdi-loading,
.i-mdi-account-check,
.i-mdi-account-plus,
.i-mdi-signature,
.i-mdi-arrow-left {
  display: inline-block;
  width: 1em;
  height: 1em;
}

.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style> 