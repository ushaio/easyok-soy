<script lang="ts">
import { defineComponent, ref } from "vue";
import { NCard, NModal, NIcon, NTag } from "naive-ui";
import { InfoOutlined } from "@vicons/antd";

// 定义公告类型接口
interface Notice {
  title: string;
  content: string;
  time: string;
  tag: string;
  type: string;
}

export default defineComponent({
  name: 'NoticeCard',
  setup() {
    // 公告数据
    const notices = ref([
      {
        title: "多币种计价功能上线",
        content:
          "新增多币种计价功能，现在可以支持BTC、USDT、USD、CNY、JPY和SGD六种货币计价查看资产，方便您进行资产管理。",
        time: "2023-07-15 14:30",
        tag: "新增",
        type: "success",
      },
      {
        title: "系统升级通知",
        content:
          "为提供更好的服务体验，系统将于2023年6月15日凌晨2:00-4:00进行维护升级，期间部分功能可能暂时无法使用。",
        time: "2023-06-10 10:30",
        tag: "维护",
        type: "warning",
      },
      {
        title: "欧易WebSocket功能上线",
        content:
          "欧易WebSocket连接功能已上线，现在您可以实时监控您的API连接状态和接收市场数据了。",
        time: "2023-06-08 14:20",
        tag: "新增",
        type: "success",
      },
      {
        title: "安全提醒",
        content:
          "近期有不法分子冒充平台客服进行诈骗，请广大用户提高警惕，保护好个人账户信息和资产安全。",
        time: "2023-06-05 09:15",
        tag: "安全",
        type: "danger",
      },
    ]);

    // 公告弹窗相关状态
    const noticeDialogVisible = ref(false);
    const currentNotice = ref<Notice>({
      title: "",
      content: "",
      time: "",
      tag: "",
      type: "info",
    });

    // 显示公告详情
    const showNoticeDetail = (notice: Notice) => {
      currentNotice.value = notice;
      noticeDialogVisible.value = true;
    };

    return {
      notices,
      noticeDialogVisible,
      currentNotice,
      showNoticeDetail
    };
  }
});
</script>

<template>
  <NCard class="notice-card" hoverable :bordered="false">
    <template #header>
      <div class="card-header">
        <span>系统公告</span>
        <span class="view-more">查看更多</span>
      </div>
    </template>
    <div class="notice-list">
      <div
        v-for="(notice, index) in notices"
        :key="index"
        class="notice-item"
        @click="showNoticeDetail(notice)"
      >
        <div class="notice-content">{{ notice.title }}</div>
        <div class="notice-date">{{ notice.time }}</div>
      </div>
    </div>
  </NCard>

  <!-- 公告详情弹窗 -->
  <NModal
    v-model:show="noticeDialogVisible"
    :title="currentNotice.title"
    preset="card"
    style="width: 500px"
    :mask-closable="true"
  >
    <div class="notice-info">
      <div class="notice-tag" :class="'tag-' + currentNotice.type">
        {{ currentNotice.tag }}
      </div>
      <div class="notice-time">{{ currentNotice.time }}</div>
    </div>
    <div class="notice-detail-content">
      {{ currentNotice.content }}
    </div>
  </NModal>
</template>

<style scoped>
/* 系统公告样式 */
.notice-card {
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.view-more {
  font-size: 12px;
  color: var(--primary-color);
  cursor: pointer;
}

.notice-list {
  padding: 0;
}

.notice-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid var(--divider-color);
  cursor: pointer;
  transition: all 0.3s;
}

.notice-item:hover {
  background-color: var(--card-color);
}

.notice-item:last-child {
  border-bottom: none;
}

.notice-content {
  font-size: 14px;
  color: var(--text-color);
}

.notice-date {
  font-size: 12px;
  color: var(--text-color-3);
}

/* 公告详情弹窗样式 */
.notice-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.notice-tag {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.tag-success {
  background-color: rgba(0, 179, 123, 0.1);
  color: var(--success-color);
}

.tag-warning {
  background-color: rgba(247, 181, 0, 0.1);
  color: var(--warning-color);
}

.tag-danger {
  background-color: rgba(245, 63, 63, 0.1);
  color: var(--error-color);
}

.tag-info {
  background-color: rgba(51, 136, 255, 0.1);
  color: var(--info-color);
}

.notice-time {
  font-size: 12px;
  color: var(--text-color-3);
}

.notice-detail-content {
  padding: 16px;
  background-color: var(--card-color);
  border-radius: 4px;
  font-size: 14px;
  line-height: 1.6;
}
</style> 