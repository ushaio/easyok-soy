<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useThemeStore } from '@/store/modules/theme';

const themeStore = useThemeStore();
const router = useRouter();

const isDarkMode = computed(() => themeStore.darkMode);

const goToLogin = () => {
  router.push('/login');
};

const features = [
  {
    title: '安全加密',
    description: '采用业界领先的加密技术，保障您的数字资产安全',
    icon: 'i-carbon-security'
  },
  {
    title: '智能管理',
    description: '智能化资产配置建议，优化您的投资组合',
    icon: 'i-carbon-chart-line'
  },
  {
    title: '实时监控',
    description: '全天候监控市场动态，捕捉最佳交易时机',
    icon: 'i-carbon-analytics'
  },
  {
    title: '多平台支持',
    description: '支持多种主流加密货币交易平台，一站式管理',
    icon: 'i-carbon-connect'
  }
];

const testimonials = [
  {
    content: 'EasyOK帮助我轻松管理分散在各个平台的加密资产，大大提高了我的投资效率。',
    author: '李先生，资深投资者'
  },
  {
    content: '界面简洁易用，安全性高，是我见过的最好用的加密资产管理系统。',
    author: '张女士，加密货币爱好者'
  },
  {
    content: '实时监控功能让我不再错过任何交易机会，收益提升了30%。',
    author: '王先生，专业交易员'
  }
];
</script>

<template>
  <div class="min-h-screen" :class="[isDarkMode ? 'bg-black text-white' : 'bg-white text-black']">
    <!-- 导航栏 -->
    <header
      class="fixed left-0 right-0 top-0 z-50 flex items-center justify-between px-8 py-4 backdrop-blur-lg"
      :class="[isDarkMode ? 'bg-black/70' : 'bg-white/70']"
    >
      <div class="flex items-center">
        <SystemLogo class="mr-2 h-10 w-10" />
        <span class="text-xl font-medium">EasyOK</span>
      </div>
      <nav class="hidden items-center md:flex space-x-8">
        <a href="#features" class="transition hover:text-primary">功能特点</a>
        <a href="#testimonials" class="transition hover:text-primary">用户评价</a>
        <a href="#about" class="transition hover:text-primary">关于我们</a>
      </nav>
      <div>
        <NButton type="primary" class="rounded-full px-6 py-2 text-base font-medium" @click="goToLogin">
          登录系统
        </NButton>
      </div>
    </header>

    <!-- 英雄区 -->
    <section class="flex flex-col items-center px-4 pb-16 pt-24 text-center lg:px-24 md:px-12">
      <div class="mb-8 mt-24">
        <h1 class="mb-6 text-4xl font-bold leading-tight lg:text-6xl md:text-5xl">EasyOK 加密资产管理系统</h1>
        <p class="mx-auto mb-10 max-w-3xl text-xl opacity-80 md:text-2xl">简单、高效、安全的加密货币资产管理解决方案</p>
        <div class="flex flex-col justify-center gap-4 md:flex-row">
          <NButton type="primary" size="large" class="rounded-full px-8 py-3 text-lg font-medium" @click="goToLogin">
            开始使用
          </NButton>
          <NButton ghost size="large" class="rounded-full px-8 py-3 text-lg font-medium">
            <a href="#features" class="inline-block h-full w-full">了解更多</a>
          </NButton>
        </div>
      </div>
      <div class="mx-auto mt-12 max-w-5xl w-full overflow-hidden rounded-2xl shadow-2xl">
        <img
          src="https://images.unsplash.com/photo-1639762681057-408e52192e55?q=80&w=2232&auto=format&fit=crop"
          alt="EasyOK系统截图"
          class="w-full object-cover"
        />
      </div>
    </section>

    <!-- 特性区 -->
    <section id="features" class="px-4 py-20 lg:px-24 md:px-12">
      <h2 class="mb-16 text-center text-3xl font-bold md:text-4xl">功能特点</h2>
      <div class="grid grid-cols-1 mx-auto max-w-6xl gap-12 md:grid-cols-2">
        <div
          v-for="feature in features"
          :key="feature.title"
          class="rounded-2xl p-8 transition-all duration-300 hover:scale-105 hover:transform"
          :class="isDarkMode ? 'bg-zinc-900' : 'bg-gray-50'"
        >
          <div class="mb-4 text-4xl text-primary" :class="[feature.icon]"></div>
          <h3 class="mb-3 text-2xl font-bold">{{ feature.title }}</h3>
          <p class="text-lg opacity-80">{{ feature.description }}</p>
        </div>
      </div>
    </section>

    <!-- 用户评价 -->
    <section id="testimonials" class="px-4 py-20 lg:px-24 md:px-12" :class="isDarkMode ? 'bg-zinc-900' : 'bg-gray-50'">
      <h2 class="mb-16 text-center text-3xl font-bold md:text-4xl">用户评价</h2>
      <div class="grid grid-cols-1 mx-auto max-w-6xl gap-8 md:grid-cols-3">
        <div
          v-for="testimonial in testimonials"
          :key="testimonial.author"
          class="rounded-2xl p-8"
          :class="isDarkMode ? 'bg-zinc-800' : 'bg-white'"
        >
          <div class="mb-4 text-3xl text-primary">"</div>
          <p class="mb-6 text-lg opacity-90">{{ testimonial.content }}</p>
          <p class="font-medium">{{ testimonial.author }}</p>
        </div>
      </div>
    </section>

    <!-- 关于我们 -->
    <section id="about" class="px-4 py-20 lg:px-24 md:px-12">
      <div class="mx-auto max-w-4xl text-center">
        <h2 class="mb-8 text-3xl font-bold md:text-4xl">关于我们</h2>
        <p class="mb-8 text-lg opacity-80">
          EasyOK是一家专注于加密资产管理的科技公司，致力于为用户提供安全、高效、智能的加密资产管理解决方案。我们的团队由区块链技术专家、金融分析师和用户体验设计师组成，拥有丰富的行业经验和技术实力。
        </p>
        <p class="text-lg opacity-80">
          我们的使命是简化加密资产管理流程，让更多人能够安全、便捷地参与数字经济，分享区块链技术带来的价值和机遇。
        </p>
      </div>
    </section>

    <!-- 底部区域 -->
    <footer class="px-4 py-12 lg:px-24 md:px-12" :class="isDarkMode ? 'bg-zinc-950' : 'bg-gray-100'">
      <div class="grid grid-cols-1 mx-auto max-w-6xl gap-8 md:grid-cols-4">
        <div>
          <div class="mb-4 flex items-center">
            <SystemLogo class="mr-2 h-8 w-8" />
            <span class="text-lg font-medium">EasyOK</span>
          </div>
          <p class="opacity-70">简单、高效、安全的加密资产管理解决方案</p>
        </div>
        <div>
          <h4 class="mb-4 font-bold">产品</h4>
          <ul class="opacity-70 space-y-2">
            <li><a href="#features" class="hover:text-primary">功能特点</a></li>
            <li><a href="#" class="hover:text-primary">定价方案</a></li>
            <li><a href="#" class="hover:text-primary">使用指南</a></li>
          </ul>
        </div>
        <div>
          <h4 class="mb-4 font-bold">公司</h4>
          <ul class="opacity-70 space-y-2">
            <li><a href="#about" class="hover:text-primary">关于我们</a></li>
            <li><a href="#" class="hover:text-primary">加入团队</a></li>
            <li><a href="#" class="hover:text-primary">联系我们</a></li>
          </ul>
        </div>
        <div>
          <h4 class="mb-4 font-bold">法律</h4>
          <ul class="opacity-70 space-y-2">
            <li><a href="#" class="hover:text-primary">隐私政策</a></li>
            <li><a href="#" class="hover:text-primary">服务条款</a></li>
          </ul>
        </div>
      </div>
      <div
        class="mx-auto mt-12 max-w-6xl border-t pt-8 text-center opacity-70"
        :class="isDarkMode ? 'border-zinc-800' : 'border-gray-200'"
      >
        <p>© {{ new Date().getFullYear() }} EasyOK 加密资产管理系统. 保留所有权利.</p>
      </div>
    </footer>
  </div>
</template>

<style scoped>
html {
  scroll-behavior: smooth;
}
</style>
