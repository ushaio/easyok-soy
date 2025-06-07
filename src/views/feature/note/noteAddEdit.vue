<template>
  <div class="note-add-edit-container">
    <n-card title="交易复盘笔记">
      <n-form :model="formValue" label-placement="left" label-width="auto" require-mark-placement="right-hanging">
        <n-form-item label="标题" path="title">
          <n-input v-model:value="formValue.title" placeholder="请输入笔记标题" />
        </n-form-item>
        <n-form-item label="标签" path="tags">
          <n-dynamic-tags v-model:value="formValue.tags" />
        </n-form-item>
        <n-form-item label="内容" path="content">
          <mavon-editor 
            v-model="formValue.content" 
            :toolbars="markdownOption"
            :box-shadow="false"
            default-open="edit"
            language="zh-CN"
            style="height: 500px" 
          />
        </n-form-item>
        <n-form-item>
          <n-space justify="end">
            <n-button @click="goBack">取消</n-button>
            <n-button type="primary" @click="handleSave">保存</n-button>
          </n-space>
        </n-form-item>
      </n-form>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useMessage } from 'naive-ui';
import mavonEditor from 'mavon-editor';
import 'mavon-editor/dist/css/index.css';

const router = useRouter();
const message = useMessage();

// 表单数据
const formValue = reactive({
  title: '',
  content: '',
  tags: []
});

// markdown编辑器配置
const markdownOption = {
  bold: true, // 粗体
  italic: true, // 斜体
  header: true, // 标题
  underline: true, // 下划线
  strikethrough: true, // 中划线
  mark: true, // 标记
  superscript: true, // 上角标
  subscript: true, // 下角标
  quote: true, // 引用
  ol: true, // 有序列表
  ul: true, // 无序列表
  link: true, // 链接
  imagelink: true, // 图片链接
  code: true, // 代码块
  table: true, // 表格
  fullscreen: true, // 全屏编辑
  readmodel: true, // 沉浸式阅读
  htmlcode: true, // 展示html源码
  help: true, // 帮助
  undo: true, // 上一步
  redo: true, // 下一步
  trash: true, // 清空
  save: true, // 保存
  navigation: true, // 导航目录
  subfield: true, // 单双栏模式
  preview: true, // 预览
};

// 返回列表页
const goBack = () => {
  router.push('/feature/note');
};

// 保存笔记
const handleSave = async () => {
  if (!formValue.title.trim()) {
    message.error('请输入笔记标题');
    return;
  }
  if (!formValue.content.trim()) {
    message.error('请输入笔记内容');
    return;
  }

  try {
    // 这里添加保存笔记的API调用
    // await api.saveNote(formValue);
    message.success('保存成功');
    goBack();
  } catch (error) {
    message.error('保存失败，请重试');
    console.error(error);
  }
};

const fetchNoteDetail = async () => {
  loading.value = true;
  try {
    const res = await getNoteDetail(noteId.value);
    // 如果API返回数据则使用，否则使用模拟数据
    if (res && typeof res === 'object' && 'id' in res && 'title' in res && 'content' in res && 'tags' in res) {
      const noteData = res as any;
      formValue.title = noteData.title;
      formValue.content = noteData.content;
      formValue.tags = noteData.tags;
    } else {
      // 使用模拟数据，实际项目中替换为API调用
      if (noteId.value === '1') {
        Object.assign(formValue, {
          title: '比特币突破30000美元的交易复盘',
          content: '今日比特币突破30000美元，我在28500位置做多，止盈位设置在31000。\n\n## 市场分析\n- 整体市场呈现上涨趋势\n- 交易量放大\n- 主要阻力位在32000附近\n\n## 交易策略\n1. 设置止损在27500\n2. 分批止盈：30000, 30500, 31000\n3. 使用5倍杠杆\n\n## 心得体会\n这次交易成功主要是因为把握了市场情绪，在恐慌时坚定做多。',
          tags: ['比特币', '做多', '技术分析']
        });
      } else if (noteId.value === '2') {
        Object.assign(formValue, {
          title: 'ETH/USDT交易失误分析',
          content: '今天在ETH/USDT对上做空失败，总结如下：\n\n## 错误分析\n- 未注意大盘整体趋势\n- 止损位设置过紧\n- 仓位过重\n\n## 改进方向\n1. 交易前必须关注大盘走势\n2. 控制单次风险在总资金的2%以内\n3. 避免追涨杀跌',
          tags: ['以太坊', '做空', '失误分析']
        });
      }
    }
  } catch (error) {
    console.error('获取笔记详情失败', error);
    message.error('获取笔记详情失败');
  } finally {
    loading.value = false;
  }
};
</script>

<style>
.note-add-edit-container {
  padding: 16px;
}
.v-note-wrapper .v-note-panel {
  min-height: 500px;
}
</style>