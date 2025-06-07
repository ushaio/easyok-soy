<template>
  <div class="note-container">
    <n-card>
      <template #header>
        <div class="header-wrapper">
          <div class="title">交易复盘笔记</div>
          <n-button type="primary" @click="handleAddNote">
            <template #icon>
              <icon-carbon-add />
            </template>
            新增笔记
          </n-button>
        </div>
      </template>

      <n-spin :show="loading">
        <n-empty v-if="noteList.length === 0 && !loading" description="暂无笔记数据" />
        
        <div v-else class="note-list">
          <n-card v-for="note in noteList" :key="note.id" class="note-card" hoverable>
            <template #header>
              <div class="note-header">
                <h3 class="note-title">{{ note.title }}</h3>
                <n-space>
                  <n-button quaternary circle size="small" @click="handleEditNote(note)">
                    <template #icon>
                      <icon-carbon-edit />
                    </template>
                  </n-button>
                  <n-popconfirm @positive-click="handleDeleteNote(note.id)">
                    <template #trigger>
                      <n-button quaternary circle size="small">
                        <template #icon>
                          <icon-carbon-trash-can />
                        </template>
                      </n-button>
                    </template>
                    确定要删除这条笔记吗？
                  </n-popconfirm>
                </n-space>
              </div>
            </template>
            
            <div class="note-tags" v-if="note.tags && note.tags.length">
              <n-tag v-for="tag in note.tags" :key="tag" size="small" type="info" class="note-tag">{{ tag }}</n-tag>
            </div>
            
            <div class="note-preview" @click="handleViewNote(note)">
              {{ note.content.length > 200 ? note.content.substring(0, 200) + '...' : note.content }}
            </div>
            
            <template #footer>
              <div class="note-footer">
                <span class="note-time">创建时间: {{ formatDateTime(note.createTime) }}</span>
                <n-button text type="primary" @click="handleViewNote(note)">查看详情</n-button>
              </div>
            </template>
          </n-card>
        </div>
      </n-spin>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { formatDateTime } from '@/utils/date';
import { getNoteList, deleteNote, type NoteItem } from '@/service/api/feature/note';
import { useMessage } from 'naive-ui';

const router = useRouter();
const loading = ref(false);
const message = useMessage();

// 笔记列表
const noteList = ref<NoteItem[]>([]);

// 获取笔记列表
const fetchNoteList = async () => {
  loading.value = true;
  try {
    const res = await getNoteList();
    // 如果API返回数据则使用，否则使用模拟数据
    if (res && Array.isArray(res)) {
      noteList.value = res;
    } else {
      // 模拟笔记数据
      noteList.value = [
        {
          id: '1',
          title: '比特币突破30000美元的交易复盘',
          content: '今日比特币突破30000美元，我在28500位置做多，止盈位设置在31000。\n\n## 市场分析\n- 整体市场呈现上涨趋势\n- 交易量放大\n- 主要阻力位在32000附近\n\n## 交易策略\n1. 设置止损在27500\n2. 分批止盈：30000, 30500, 31000\n3. 使用5倍杠杆\n\n## 心得体会\n这次交易成功主要是因为把握了市场情绪，在恐慌时坚定做多。',
          tags: ['比特币', '做多', '技术分析'],
          createTime: '2023-11-01 14:30:00'
        },
        {
          id: '2',
          title: 'ETH/USDT交易失误分析',
          content: '今天在ETH/USDT对上做空失败，总结如下：\n\n## 错误分析\n- 未注意大盘整体趋势\n- 止损位设置过紧\n- 仓位过重\n\n## 改进方向\n1. 交易前必须关注大盘走势\n2. 控制单次风险在总资金的2%以内\n3. 避免追涨杀跌',
          tags: ['以太坊', '做空', '失误分析'],
          createTime: '2023-10-25 09:15:00'
        }
      ];
    }
  } catch (error) {
    console.error('获取笔记列表失败', error);
  } finally {
    loading.value = false;
  }
};

// 新增笔记
const handleAddNote = () => {
  router.push('/feature/note/add');
};

// 编辑笔记
const handleEditNote = (note: NoteItem) => {
  router.push({
    path: '/feature/note/edit',
    query: { id: note.id }
  });
};

// 查看笔记详情
const handleViewNote = (note: NoteItem) => {
  router.push({
    path: '/feature/note/detail',
    query: { id: note.id }
  });
};

// 删除笔记
const handleDeleteNote = async (id: string) => {
  try {
    await deleteNote(id);
    message.success('删除成功');
    noteList.value = noteList.value.filter(item => item.id !== id);
  } catch (error) {
    message.error('删除失败');
    console.error(error);
  }
};

onMounted(() => {
  fetchNoteList();
});
</script>

<style scoped>
.note-container {
  padding: 16px;
}

.header-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 18px;
  font-weight: bold;
}

.note-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
  margin-top: 16px;
}

.note-card {
  transition: all 0.3s;
}

.note-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.note-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.note-title {
  margin: 0;
  font-size: 16px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.note-tags {
  margin: 8px 0;
}

.note-tag {
  margin-right: 8px;
  margin-bottom: 8px;
}

.note-preview {
  margin: 8px 0;
  font-size: 14px;
  color: #666;
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  cursor: pointer;
}

.note-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: #999;
}
</style>