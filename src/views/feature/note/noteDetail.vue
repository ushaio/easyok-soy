<template>
  <div class="note-detail-container">
    <n-card>
      <template #header>
        <div class="header-wrapper">
          <n-breadcrumb>
            <n-breadcrumb-item @click="goBack">
              <span class="link-text">笔记列表</span>
            </n-breadcrumb-item>
            <n-breadcrumb-item>笔记详情</n-breadcrumb-item>
          </n-breadcrumb>
          <div class="header-actions">
            <n-button type="primary" @click="handleEdit">
              <template #icon>
                <icon-carbon-edit />
              </template>
              编辑
            </n-button>
          </div>
        </div>
      </template>

      <n-spin :show="loading">
        <template v-if="!loading && noteDetail">
          <div class="note-header">
            <h1 class="note-title">{{ noteDetail.title }}</h1>
            <div class="note-info">
              <span>创建时间: {{ formatDateTime(noteDetail.createTime) }}</span>
            </div>
          </div>

          <div class="note-tags" v-if="noteDetail.tags && noteDetail.tags.length">
            <n-tag v-for="tag in noteDetail.tags" :key="tag" size="small" type="info" class="note-tag">{{ tag }}</n-tag>
          </div>

          <div class="note-content">
            <mavon-editor 
              v-model="noteDetail.content" 
              :subfield="false"
              :defaultOpen="'preview'" 
              :toolbarsFlag="false"
              :editable="false"
              :navigation="true"
              :boxShadow="false"
              previewBackground="#fff"
            />
          </div>
        </template>
        <n-empty v-else-if="!loading && !noteDetail" description="笔记不存在或已被删除" />
      </n-spin>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import mavonEditor from 'mavon-editor';
import 'mavon-editor/dist/css/index.css';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const noteId = ref<string>('');

interface NoteDetail {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createTime: string;
}

const noteDetail = ref<NoteDetail | null>(null);

// 日期格式化函数
const formatDateTime = (dateString: string): string => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// 获取笔记详情
const fetchNoteDetail = async () => {
  loading.value = true;
  try {
    const res = await getNoteDetail(noteId.value);
    // 如果API返回数据则使用，否则使用模拟数据
    if (res && typeof res === 'object' && 'id' in res && 'title' in res && 'content' in res) {
      noteDetail.value = res as any;
    } else {
      // 使用模拟数据，实际项目中替换为API调用
      if (noteId.value === '1') {
        noteDetail.value = {
          id: '1',
          title: '比特币突破30000美元的交易复盘',
          content: '今日比特币突破30000美元，我在28500位置做多，止盈位设置在31000。\n\n## 市场分析\n- 整体市场呈现上涨趋势\n- 交易量放大\n- 主要阻力位在32000附近\n\n## 交易策略\n1. 设置止损在27500\n2. 分批止盈：30000, 30500, 31000\n3. 使用5倍杠杆\n\n## 心得体会\n这次交易成功主要是因为把握了市场情绪，在恐慌时坚定做多。',
          tags: ['比特币', '做多', '技术分析'],
          createTime: '2023-11-01 14:30:00'
        };
      } else if (noteId.value === '2') {
        noteDetail.value = {
          id: '2',
          title: 'ETH/USDT交易失误分析',
          content: '今天在ETH/USDT对上做空失败，总结如下：\n\n## 错误分析\n- 未注意大盘整体趋势\n- 止损位设置过紧\n- 仓位过重\n\n## 改进方向\n1. 交易前必须关注大盘走势\n2. 控制单次风险在总资金的2%以内\n3. 避免追涨杀跌',
          tags: ['以太坊', '做空', '失误分析'],
          createTime: '2023-10-25 09:15:00'
        };
      } else {
        noteDetail.value = null;
      }
    }
  } catch (error) {
    console.error('获取笔记详情失败', error);
  } finally {
    loading.value = false;
  }
};

// 返回列表页
const goBack = () => {
  router.push('/feature/note');
};

// 编辑笔记
const handleEdit = () => {
  router.push({
    path: '/feature/note/edit',
    query: { id: noteId.value }
  });
};

onMounted(() => {
  noteId.value = route.query.id as string;
  if (noteId.value) {
    fetchNoteDetail();
  } else {
    noteDetail.value = null;
    loading.value = false;
  }
});
</script>

<style scoped>
.note-detail-container {
  padding: 16px;
}

.header-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.link-text {
  cursor: pointer;
  color: #2080f0;
}

.link-text:hover {
  text-decoration: underline;
}

.note-header {
  margin-bottom: 16px;
}

.note-title {
  margin: 0 0 8px 0;
  font-size: 24px;
  font-weight: bold;
}

.note-info {
  font-size: 14px;
  color: #999;
}

.note-tags {
  margin-bottom: 16px;
}

.note-tag {
  margin-right: 8px;
}

.note-content {
  margin-top: 24px;
}

.v-note-wrapper .v-note-panel {
  min-height: 500px;
}
</style> 