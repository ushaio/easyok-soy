<script setup lang="ts">
import { computed } from 'vue';
import { useThemeStore } from '@/store/modules/theme';
import { useRouter } from 'vue-router';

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
  <div :class="['min-h-screen', isDarkMode ? 'bg-black text-white' : 'bg-white text-black']">
    <!-- 导航栏 -->
    <header
      :class="[
        'fixed top-0 left-0 right-0 z-50 px-8 py-4 backdrop-blur-lg flex items-center justify-between',
        isDarkMode ? 'bg-black/70' : 'bg-white/70'
      ]"
    >
      <div class="flex items-center">
        <SystemLogo class="w-10 h-10 mr-2" />
        <span class="text-xl font-medium">EasyOK</span>
      </div>
      <nav class="hidden md:flex items-center space-x-8">
        <a href="#features" class="transition hover:text-primary">功能特点</a>
        <a href="#testimonials" class="transition hover:text-primary">用户评价</a>
        <a href="#about" class="transition hover:text-primary">关于我们</a>
      </nav>
      <div>
        <NButton
          type="primary"
          class="rounded-full px-6 py-2 text-base font-medium"
          @click="goToLogin"
        >
          登录系统
        </NButton>
      </div>
    </header>

    <!-- 英雄区 -->
    <section class="pt-24 pb-16 px-4 md:px-12 lg:px-24 flex flex-col items-center text-center">
      <div class="mt-24 mb-8">
        <h1 class="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
          EasyOK 加密资产管理系统
        </h1>
        <p class="text-xl md:text-2xl max-w-3xl mx-auto opacity-80 mb-10">
          简单、高效、安全的加密货币资产管理解决方案
        </p>
        <div class="flex flex-col md:flex-row gap-4 justify-center">
          <NButton
            type="primary"
            size="large"
            class="rounded-full px-8 py-3 text-lg font-medium"
            @click="goToLogin"
          >
            开始使用
          </NButton>
          <NButton
            ghost
            size="large"
            class="rounded-full px-8 py-3 text-lg font-medium"
          >
            <a href="#features" class="inline-block w-full h-full">了解更多</a>
          </NButton>
        </div>
      </div>
      <div class="w-full max-w-5xl mx-auto mt-12 rounded-2xl overflow-hidden shadow-2xl">
        <img
          src="https://images.unsplash.com/photo-1639762681057-408e52192e55?q=80&w=2232&auto=format&fit=crop"
          alt="EasyOK系统截图"
          class="w-full object-cover"
        />
      </div>
    </section>

    <!-- 特性区 -->
    <section id="features" class="py-20 px-4 md:px-12 lg:px-24">
      <h2 class="text-3xl md:text-4xl font-bold text-center mb-16">功能特点</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-6xl mx-auto">
        <div
          v-for="feature in features"
          :key="feature.title"
          class="p-8 rounded-2xl transition-all duration-300 hover:transform hover:scale-105"
          :class="isDarkMode ? 'bg-zinc-900' : 'bg-gray-50'"
        >
          <div :class="['text-4xl text-primary mb-4', feature.icon]"></div>
          <h3 class="text-2xl font-bold mb-3">{{ feature.title }}</h3>
          <p class="opacity-80 text-lg">{{ feature.description }}</p>
        </div>
      </div>
    </section>

    <!-- 用户评价 -->
    <section
      id="testimonials"
      class="py-20 px-4 md:px-12 lg:px-24"
      :class="isDarkMode ? 'bg-zinc-900' : 'bg-gray-50'"
    >
      <h2 class="text-3xl md:text-4xl font-bold text-center mb-16">用户评价</h2>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        <div
          v-for="testimonial in testimonials"
          :key="testimonial.author"
          class="p-8 rounded-2xl"
          :class="isDarkMode ? 'bg-zinc-800' : 'bg-white'"
        >
          <div class="text-3xl text-primary mb-4">"</div>
          <p class="text-lg mb-6 opacity-90">{{ testimonial.content }}</p>
          <p class="font-medium">{{ testimonial.author }}</p>
        </div>
      </div>
    </section>

    <!-- 关于我们 -->
    <section id="about" class="py-20 px-4 md:px-12 lg:px-24">
      <div class="max-w-4xl mx-auto text-center">
        <h2 class="text-3xl md:text-4xl font-bold mb-8">关于我们</h2>
        <p class="text-lg opacity-80 mb-8">
          EasyOK是一家专注于加密资产管理的科技公司，致力于为用户提供安全、高效、智能的加密资产管理解决方案。我们的团队由区块链技术专家、金融分析师和用户体验设计师组成，拥有丰富的行业经验和技术实力。
        </p>
        <p class="text-lg opacity-80">
          我们的使命是简化加密资产管理流程，让更多人能够安全、便捷地参与数字经济，分享区块链技术带来的价值和机遇。
        </p>
      </div>
    </section>

    <!-- 底部区域 -->
    <footer
      class="py-12 px-4 md:px-12 lg:px-24"
      :class="isDarkMode ? 'bg-zinc-950' : 'bg-gray-100'"
    >
      <div class="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div class="flex items-center mb-4">
            <SystemLogo class="w-8 h-8 mr-2" />
            <span class="text-lg font-medium">EasyOK</span>
          </div>
          <p class="opacity-70">简单、高效、安全的加密资产管理解决方案</p>
        </div>
        <div>
          <h4 class="font-bold mb-4">产品</h4>
          <ul class="space-y-2 opacity-70">
            <li><a href="#features" class="hover:text-primary">功能特点</a></li>
            <li><a href="#" class="hover:text-primary">定价方案</a></li>
            <li><a href="#" class="hover:text-primary">使用指南</a></li>
          </ul>
        </div>
        <div>
          <h4 class="font-bold mb-4">公司</h4>
          <ul class="space-y-2 opacity-70">
            <li><a href="#about" class="hover:text-primary">关于我们</a></li>
            <li><a href="#" class="hover:text-primary">加入团队</a></li>
            <li><a href="#" class="hover:text-primary">联系我们</a></li>
          </ul>
        </div>
        <div>
          <h4 class="font-bold mb-4">法律</h4>
          <ul class="space-y-2 opacity-70">
            <li><a href="#" class="hover:text-primary">隐私政策</a></li>
            <li><a href="#" class="hover:text-primary">服务条款</a></li>
          </ul>
        </div>
      </div>
      <div class="max-w-6xl mx-auto mt-12 pt-8 text-center opacity-70 border-t" :class="isDarkMode ? 'border-zinc-800' : 'border-gray-200'">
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