<template>
  <div class="note-edit-container">
    <n-card>
      <template #header>
        <div class="header-wrapper">
          <n-breadcrumb>
            <n-breadcrumb-item @click="goBack">
              <span class="link-text">笔记列表</span>
            </n-breadcrumb-item>
            <n-breadcrumb-item>{{ isEdit ? '编辑笔记' : '新增笔记' }}</n-breadcrumb-item>
          </n-breadcrumb>
          <n-space>
            <n-button @click="goBack">取消</n-button>
            <n-button type="primary" :loading="saving" @click="handleSave">
              {{ isEdit ? '更新' : '保存' }}
            </n-button>
          </n-space>
        </div>
      </template>

      <n-spin :show="loading">
        <n-form
          ref="formRef"
          :model="formData"
          :rules="formRules"
          label-placement="top"
          class="note-form"
        >
          <n-grid :cols="24" :x-gap="16">
            <n-form-item-gi :span="24" label="笔记标题" path="title">
              <n-input
                v-model:value="formData.title"
                placeholder="请输入笔记标题"
                maxlength="200"
                show-count
              />
            </n-form-item-gi>

            <n-form-item-gi :span="8" label="笔记类型" path="noteType">
              <n-select
                v-model:value="formData.noteType"
                :options="noteTypeOptions"
                placeholder="选择笔记类型"
              />
            </n-form-item-gi>

            <n-form-item-gi :span="8" label="笔记分类" path="categoryId">
              <n-select
                v-model:value="formData.categoryId"
                :options="categoryOptions"
                placeholder="选择分类"
                clearable
              />
            </n-form-item-gi>

            <n-form-item-gi :span="8" label="是否收藏" path="isFavorite">
              <n-switch
                v-model:value="isFavoriteSwitch"
                @update:value="handleFavoriteChange"
              >
                <template #checked>收藏</template>
                <template #unchecked>普通</template>
              </n-switch>
            </n-form-item-gi>

            <n-form-item-gi :span="24" label="标签">
              <div class="tag-input-section">
                <n-dynamic-tags
                  v-model:value="formData.tagNames"
                  :max="10"
                  @create="handleCreateTag"
                />
                <div v-if="existingTags.length > 0" class="existing-tags">
                  <div class="existing-tags-label">常用标签：</div>
                  <n-space>
                    <n-tag
                      v-for="tag in existingTags"
                      :key="tag.id"
                      :color="{ color: tag.tagColor, textColor: '#fff' }"
                      checkable
                      :checked="formData.tagNames?.includes(tag.tagName)"
                      @update:checked="(checked) => handleTagSelect(tag.tagName, checked)"
                      class="existing-tag"
                    >
                      {{ tag.tagName }}
                    </n-tag>
                  </n-space>
                </div>
              </div>
            </n-form-item-gi>

            <n-form-item-gi :span="24" label="笔记内容" path="content">
              <div class="editor-container">
                <div ref="vditorRef" class="vditor-editor"></div>
              </div>
            </n-form-item-gi>

            <n-form-item-gi :span="24" label="备注">
              <n-input
                v-model:value="formData.remark"
                type="textarea"
                placeholder="请输入备注信息"
                :rows="3"
                maxlength="500"
                show-count
              />
            </n-form-item-gi>
          </n-grid>
        </n-form>
      </n-spin>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch, nextTick } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useMessage, type FormInst, type FormRules } from 'naive-ui';
import Vditor from 'vditor';
import 'vditor/dist/index.css';
import { useThemeStore } from '@/store/modules/theme';
import {
  getNoteDetail,
  createNote,
  updateNote,
  getCategoryList,
  getTagList
} from '@/service/api/feature/note';

const route = useRoute();
const router = useRouter();
const message = useMessage();
const theme = useThemeStore();

// 响应式数据
const loading = ref(false);
const saving = ref(false);
const formRef = ref<FormInst>();
const vditorRef = ref<HTMLElement>();
const vditor = ref<Vditor>();
const noteId = ref<number>();
const isEdit = computed(() => !!noteId.value);

// 分类和标签数据
const categories = ref<Api.Note.Category[]>([]);
const existingTags = ref<Api.Note.Tag[]>([]);

// 表单数据
const formData = ref<Api.Note.NoteForm>({
  title: '',
  content: '',
  noteType: 'personal',
  categoryId: undefined,
  isFavorite: '0',
  tagNames: [],
  remark: ''
});

const isFavoriteSwitch = ref(false);

// 表单验证规则
const formRules: FormRules = {
  title: [
    { required: true, message: '请输入笔记标题', trigger: 'blur' },
    { min: 1, max: 200, message: '标题长度在1到200个字符', trigger: 'blur' }
  ],
  noteType: [
    { required: true, message: '请选择笔记类型', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入笔记内容', trigger: 'blur' }
  ]
};

// 选项数据
const noteTypeOptions = [
  { label: '个人笔记', value: 'personal' },
  { label: '交易复盘', value: 'trading' },
  { label: '市场分析', value: 'market' }
];

const categoryOptions = computed(() => [
  { label: '无分类', value: undefined },
  ...categories.value.map(cat => ({
    label: cat.categoryName,
    value: cat.id
  }))
]);

// Vditor编辑器
const initVditor = async () => {
  await nextTick();
  if (!vditorRef.value) return;

  vditor.value = new Vditor(vditorRef.value, {
    height: 500,
    theme: theme.darkMode ? 'dark' : 'classic',
    icon: 'material',
    mode: 'wysiwyg',
    placeholder: '请输入笔记内容...',
    cache: { enable: false },
    toolbar: [
      'emoji',
      'headings',
      'bold',
      'italic',
      'strike',
      'link',
      '|',
      'list',
      'ordered-list',
      'check',
      'outdent',
      'indent',
      '|',
      'quote',
      'line',
      'code',
      'inline-code',
      'insert-before',
      'insert-after',
      '|',
      'table',
      '|',
      'undo',
      'redo',
      '|',
      'fullscreen',
      'edit-mode',
      {
        name: 'more',
        toolbar: ['both', 'code-theme', 'content-theme', 'export', 'outline', 'preview', 'devtools']
      }
    ],
    after: () => {
      if (formData.value.content) {
        vditor.value?.setValue(formData.value.content);
      }
    },
    input: (value: string) => {
      formData.value.content = value;
    }
  });
};

// 主题切换监听
const stopThemeWatch = watch(
  () => theme.darkMode,
  (newValue) => {
    const themeMode = newValue ? 'dark' : 'classic';
    vditor.value?.setTheme(themeMode);
  }
);

// 数据加载
const loadCategories = async () => {
  try {
    const res = await getCategoryList();
    categories.value = res || [];
  } catch (error) {
    console.error('获取分类列表失败', error);
  }
};

const loadTags = async () => {
  try {
    const res = await getTagList();
    existingTags.value = res || [];
  } catch (error) {
    console.error('获取标签列表失败', error);
  }
};

const loadNoteDetail = async () => {
  if (!noteId.value) return;
  
  loading.value = true;
  try {
    const res = await getNoteDetail(noteId.value);
    if (res) {
      formData.value = {
        id: res.id,
        title: res.title,
        content: res.content,
        noteType: res.noteType,
        categoryId: res.categoryId,
        isFavorite: res.isFavorite,
        tagNames: res.tags?.map(tag => tag.tagName) || [],
        remark: res.remark
      };
      isFavoriteSwitch.value = res.isFavorite === '1';
      
      // 设置编辑器内容
      if (vditor.value) {
        vditor.value.setValue(res.content);
      }
    }
  } catch (error) {
    console.error('获取笔记详情失败', error);
    message.error('获取笔记详情失败');
  } finally {
    loading.value = false;
  }
};

// 事件处理
const handleFavoriteChange = (value: boolean) => {
  formData.value.isFavorite = value ? '1' : '0';
};

const handleCreateTag = (label: string) => {
  return {
    label,
    value: label
  };
};

const handleTagSelect = (tagName: string, checked: boolean) => {
  if (!formData.value.tagNames) {
    formData.value.tagNames = [];
  }
  
  if (checked) {
    if (!formData.value.tagNames.includes(tagName)) {
      formData.value.tagNames.push(tagName);
    }
  } else {
    const index = formData.value.tagNames.indexOf(tagName);
    if (index > -1) {
      formData.value.tagNames.splice(index, 1);
    }
  }
};

const handleSave = async () => {
  if (!formRef.value) return;
  
  try {
    await formRef.value.validate();
    
    // 获取编辑器内容
    if (vditor.value) {
      formData.value.content = vditor.value.getValue();
    }
    
    if (!formData.value.content.trim()) {
      message.error('请输入笔记内容');
      return;
    }
    
    saving.value = true;
    
    if (isEdit.value) {
      await updateNote(formData.value);
      message.success('更新成功');
    } else {
      await createNote(formData.value);
      message.success('创建成功');
    }
    
    goBack();
  } catch (error) {
    console.error('保存失败', error);
    message.error('保存失败');
  } finally {
    saving.value = false;
  }
};

const goBack = () => {
  router.push('/feature/note');
};

// 生命周期
onMounted(async () => {
  const id = route.query.id;
  if (id) {
    noteId.value = Number(id);
  }
  
  await Promise.all([
    loadCategories(),
    loadTags()
  ]);
  
  await initVditor();
  
  if (noteId.value) {
    await loadNoteDetail();
  }
});

onUnmounted(() => {
  stopThemeWatch();
  vditor.value?.destroy();
});
</script>

<style scoped>
.note-edit-container {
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

.note-form {
  margin-top: 16px;
}

.tag-input-section {
  width: 100%;
}

.existing-tags {
  margin-top: 12px;
  padding: 12px;
  background: var(--n-color-target);
  border-radius: 6px;
}

.existing-tags-label {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 8px;
  color: var(--n-text-color-2);
}

.existing-tag {
  cursor: pointer;
}

.editor-container {
  width: 100%;
  border: 1px solid var(--n-border-color);
  border-radius: 6px;
  overflow: hidden;
}

.vditor-editor {
  width: 100%;
}

:deep(.vditor) {
  border: none;
}

:deep(.vditor-toolbar) {
  border-bottom: 1px solid var(--n-border-color);
}

@media (max-width: 768px) {
  .header-wrapper {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
  
  .note-form :deep(.n-form-item-gi) {
    grid-column: span 24;
  }
}
</style>