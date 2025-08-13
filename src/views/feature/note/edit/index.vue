<template>
  <div class="note-edit-page">
    <!-- 顶部操作栏 -->
    <div class="top-toolbar">
      <div class="toolbar-left">
        <n-button quaternary circle size="large" @click="goBack">
          <template #icon>
            <icon-carbon-arrow-left />
          </template>
        </n-button>
        <h1 class="page-title">编辑笔记</h1>
      </div>
      <div class="toolbar-right">
        <n-button quaternary @click="goBack">
          取消
        </n-button>
        <n-button type="primary" :loading="saving" @click="handleSave">
          <template #icon>
            <icon-carbon-save />
          </template>
          更新笔记
        </n-button>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="main-content">
      <n-spin :show="loading">
        <n-form ref="formRef" :model="formData" :rules="formRules" class="note-form">
          <!-- 标题输入区 -->
          <div class="title-section">
            <n-form-item path="title">
              <n-input 
                v-model:value="formData.title" 
                placeholder="请输入笔记标题..." 
                size="large"
                maxlength="200" 
                show-count
                class="title-input"
              />
            </n-form-item>
          </div>

          <!-- 主要编辑区域：左右布局 -->
          <div class="editor-layout">
            <!-- 左侧：内容编辑区 -->
            <div class="editor-left">
              <n-card size="small" class="content-card">
                <template #header>
                  <div class="content-header">
                    <icon-carbon-edit class="header-icon" />
                    <span>笔记内容</span>
                    <n-text depth="3" class="content-tip">支持 Markdown 语法</n-text>
                  </div>
                </template>
                
                <div class="editor-container">
                  <div ref="editorRef"></div>
                </div>
              </n-card>
            </div>

            <!-- 右侧：元数据设置区 -->
            <div class="editor-right">
              <n-card size="small" class="metadata-card">
                <template #header>
                  <div class="metadata-header">
                    <icon-carbon-settings class="header-icon" />
                    <span>笔记设置</span>
                  </div>
                </template>
                
                <n-form>
                  <n-grid :cols="1" :y-gap="12">
                    <!-- 分类 -->
                    <n-form-item-gi label="分类" path="categoryId">
                      <n-select 
                        v-model:value="formData.categoryId" 
                        :options="categoryOptions" 
                        placeholder="选择分类"
                        clearable
                        size="small"
                      />
                    </n-form-item-gi>

                    <!-- 类型 -->
                    <n-form-item-gi label="类型" path="noteType">
                      <n-select 
                        v-model:value="formData.noteType" 
                        :options="noteTypeOptions"
                        placeholder="选择类型"
                        size="small"
                      />
                    </n-form-item-gi>

                    <!-- 收藏 -->
                    <n-form-item-gi label="收藏">
                      <n-switch v-model:value="isFavorite" size="small">
                        <template #checked-icon>
                          <icon-carbon-favorite />
                        </template>
                        <template #unchecked-icon>
                          <icon-carbon-favorite-half />
                        </template>
                      </n-switch>
                    </n-form-item-gi>

                    <!-- 标签 -->
                    <n-form-item-gi label="标签" path="tags">
                      <div class="tags-container">
                        <n-dynamic-tags 
                          v-model:value="selectedTagNames" 
                          :render-tag="renderTag"
                          @create="handleCreateTag"
                          size="small"
                          :max="8"
                        />
                        <div v-if="recommendTags.length > 0" class="recommend-tags">
                          <n-space size="small" wrap>
                            <n-tag 
                              v-for="tag in recommendTags.slice(0, 6)" 
                              :key="tag.id"
                              :color="{ color: tag.tagColor, textColor: '#fff' }"
                              size="tiny"
                              checkable
                              :checked="selectedTagNames.includes(tag.tagName)"
                              @update:checked="(checked) => handleTagSelect(tag.tagName, checked)"
                            >
                              {{ tag.tagName }}
                            </n-tag>
                          </n-space>
                        </div>
                      </div>
                    </n-form-item-gi>
                  </n-grid>
                </n-form>
              </n-card>

              <!-- 备注区域：紧跟在笔记设置下方 -->
              <div class="remark-section">
                <n-card size="small" class="remark-card">
                  <template #header>
                    <div class="remark-header">
                      <icon-carbon-text-annotation-toggle class="header-icon" />
                      <span>备注信息</span>
                      <n-text depth="3">(可选)</n-text>
                    </div>
                  </template>
                  
                  <n-form-item>
                    <n-input 
                      v-model:value="formData.remark" 
                      type="textarea" 
                      placeholder="添加一些备注信息..." 
                      :rows="3"
                      maxlength="500" 
                      show-count
                      class="remark-input"
                    />
                  </n-form-item>
                </n-card>
              </div>
            </div>
          </div>
        </n-form>
      </n-spin>
    </div>

    <!-- 底部保存提示 -->
    <div class="bottom-tips">
      <n-text depth="3" class="save-tip">
        <icon-carbon-information class="tip-icon" />
        按 Ctrl+S 快速保存笔记
      </n-text>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, h } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useMessage, NTag } from 'naive-ui';
import Vditor from 'vditor';
import 'vditor/dist/index.css';
import { useThemeStore } from '@/store/modules/theme';
import {
    getNoteDetail,
    updateNote,
    getCategoryList,
    getTagList,
    createTag
} from '@/service/api/feature/note';

const router = useRouter();
const route = useRoute();
const message = useMessage();
const theme = useThemeStore();

// 响应式数据
const loading = ref(false);
const saving = ref(false);
const formRef = ref();
const editorRef = ref<HTMLElement>();
const vditor = ref<Vditor>();
const isFavorite = ref(false);

const allCategories = ref<Api.Note.Category[]>([]);
const allTags = ref<Api.Note.Tag[]>([]);
const selectedTagNames = ref<string[]>([]);

// 表单数据
const formData = ref<Api.Note.NoteForm>({
    id: undefined,
    title: '',
    categoryId: undefined,
    noteType: 'personal',
    content: '',
    remark: '',
    tagNames: []
});

// 表单验证规则
const formRules = {
    title: [
        { required: true, message: '请输入笔记标题', trigger: 'blur' },
        { min: 1, max: 200, message: '标题长度在 1 到 200 个字符', trigger: 'blur' }
    ],
    noteType: [
        { required: true, message: '请选择笔记类型', trigger: 'change' }
    ],
    content: [
        { required: true, message: '请输入笔记内容', trigger: 'blur' }
    ]
};

// 计算属性
const categoryOptions = computed(() => [
    ...allCategories.value.map(cat => ({
        label: cat.categoryName,
        value: cat.id
    }))
]);

const noteTypeOptions = [
    { label: '个人笔记', value: 'personal' },
    { label: '交易复盘', value: 'trading' },
    { label: '市场分析', value: 'market' }
];

// 推荐标签（基于分类和类型）
const recommendTags = computed(() => {
    return allTags.value
        .filter(tag => !selectedTagNames.value.includes(tag.tagName))
        .slice(0, 8); // 最多显示8个推荐标签
});

// 渲染标签
const renderTag = (tag: string, index: number) => {
    const tagInfo = allTags.value.find(t => t.tagName === tag);
    return h(
        NTag,
        {
            closable: true,
            color: tagInfo ? { color: tagInfo.tagColor, textColor: '#fff' } : undefined,
            onClose: () => {
                selectedTagNames.value.splice(index, 1);
            }
        },
        { default: () => tag }
    );
};

// 标签选择处理
const handleTagSelect = (tagName: string, checked: boolean) => {
    if (checked) {
        if (!selectedTagNames.value.includes(tagName)) {
            selectedTagNames.value.push(tagName);
        }
    } else {
        const index = selectedTagNames.value.indexOf(tagName);
        if (index > -1) {
            selectedTagNames.value.splice(index, 1);
        }
    }
};

// 创建新标签
const handleCreateTag = (tagName: string) => {
    createTag({
        tagName,
        tagColor: '#2080f0'
    }).then(response => {
        console.log('创建标签API响应:', response);
        if (response && response.code === 200) {
            const newTag = response.data || {
                id: Date.now(),
                tagName,
                tagColor: '#2080f0'
            };
            allTags.value.push(newTag);
            selectedTagNames.value.push(tagName);
            message.success('标签创建成功');
        } else {
            console.error('API返回错误:', response);
            message.error(response?.msg || '创建标签失败');
        }
    }).catch(error => {
        console.error('创建标签请求失败:', error);
        message.error('创建标签失败');
    });
    return tagName;
};

// 初始化编辑器
const initEditor = () => {
    if (!editorRef.value) return;

    vditor.value = new Vditor(editorRef.value, {
        width: '100%',
        height: '800px',
        toolbarConfig: {
            pin: true,
        },
        cache: {
            enable: false,
        },
        after: () => {
            vditor.value?.setValue(formData.value.content || '');
        },
        input: (value: string) => {
            formData.value.content = value;
        }
    });
};

// 数据加载
const loadCategories = async () => {
    try {
        const res = await getCategoryList();
        allCategories.value = res.data || [];
    } catch (error) {
        console.error('获取分类列表失败', error);
        allCategories.value = [];
    }
};

const loadTags = async () => {
    try {
        const res = await getTagList();
        allTags.value = res.data || [];
    } catch (error) {
        console.error('获取标签列表失败', error);
        allTags.value = [];
    }
};

const loadNoteDetail = async () => {
    const noteId = route.params.id || route.query.id;
    if (!noteId) {
        message.error('缺少笔记ID');
        goBack();
        return;
    }

    loading.value = true;
    try {
        const res = await getNoteDetail(Number(noteId));
        if (res.data) {
            const noteData = res.data;
            formData.value = {
                id: noteData.id,
                title: noteData.title,
                categoryId: noteData.categoryId,
                noteType: noteData.noteType,
                content: noteData.content,
                remark: noteData.remark,
                tagNames: noteData.tags?.map(tag => tag.tagName) || []
            };
            
            selectedTagNames.value = noteData.tags?.map(tag => tag.tagName) || [];
            isFavorite.value = noteData.isFavorite === '1';
            
            // 设置编辑器内容
            if (vditor.value) {
                vditor.value.setValue(noteData.content || '');
            }
        }
    } catch (error) {
        console.error('获取笔记详情失败', error);
        message.error('获取笔记详情失败');
        goBack();
    } finally {
        loading.value = false;
    }
};

// 事件处理
const goBack = () => {
    router.back();
};

const handleSave = async () => {
    try {
        await formRef.value?.validate();

        saving.value = true;

        const noteData = {
            ...formData.value,
            content: vditor.value?.getValue() || '',
            tagNames: selectedTagNames.value,
            isFavorite: isFavorite.value ? '1' : '0'
        };

        await updateNote(noteData);
        message.success('笔记更新成功');
        goBack();
    } catch (error) {
        console.error('更新失败', error);
        if (error && typeof error === 'object' && 'message' in error) {
            message.error(`更新失败: ${error.message}`);
        } else {
            message.error('更新失败');
        }
    } finally {
        saving.value = false;
    }
};

// 键盘快捷键
const handleKeydown = (e: KeyboardEvent) => {
    if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        handleSave();
    }
};

// 生命周期
onMounted(async () => {
    await Promise.all([
        loadCategories(),
        loadTags()
    ]);

    // 延迟初始化编辑器，确保DOM已渲染
    setTimeout(() => {
        initEditor();
    }, 100);

    // 加载笔记详情
    await loadNoteDetail();

    // 添加键盘事件监听
    document.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
    vditor.value?.destroy();
    document.removeEventListener('keydown', handleKeydown);
});
</script>

<style scoped>
.note-edit-page {
    min-height: 100vh;
    background: var(--n-color-target);
    display: flex;
    flex-direction: column;
}

/* 顶部工具栏 */
.top-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 12px;
    background: var(--n-card-color);
    border-bottom: 1px solid var(--n-border-color);
    position: sticky;
    top: 0;
    z-index: 100;
}

.toolbar-left {
    display: flex;
    align-items: center;
    gap: 12px;
}

.page-title {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    color: var(--n-text-color-1);
}

.toolbar-right {
    display: flex;
    align-items: center;
    gap: 12px;
}

/* 主要内容区域 */
.main-content {
    flex: 1;
    padding: 12px;
    max-width: 1200px;
    margin: 0 auto;
    width: 100%;
}

.note-form {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

/* 标题输入区 */
.title-section {
    margin-bottom: 12px;
}

.title-input {
    font-size: 18px;
    font-weight: 500;
}

.title-input :deep(.n-input__input-el) {
    font-size: 18px;
    font-weight: 500;
}

/* 主要编辑区域布局 */
.editor-layout {
    display: flex;
    gap: 16px;
    min-height: 600px;
}

.editor-left {
    flex: 1;
    min-width: 0;
}

.editor-right {
    width: 300px;
    flex-shrink: 0;
}

/* 内容编辑区 */
.content-card {
    border: 1px solid var(--n-border-color);
}

.content-header {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 500;
}

.content-tip {
    margin-left: auto;
    font-size: 12px;
}

.editor-container {
    min-height: 500px;
    height: 500px;
    border-radius: 6px;
    overflow: hidden;
    width: 100%;
}

.editor-container :deep(.vditor) {
    width: 100% !important;
    height: 100% !important;
}

.editor-container :deep(.vditor-content) {
    width: 100% !important;
    height: 100% !important;
}

.editor-container :deep(.vditor-toolbar) {
    width: 100% !important;
}

.editor-container :deep(.vditor-wysiwyg) {
    width: 100% !important;
    height: 100% !important;
}

/* 元数据设置区 */
.metadata-card {
    border: 1px solid var(--n-border-color);
    height: fit-content;
}

.metadata-header {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 500;
}

.header-icon {
    font-size: 16px;
    color: var(--n-primary-color);
}

.tags-container {
    display: flex;
    flex-direction: column;
    gap: 2px;
    width: 100%;
}

.recommend-tags {
    margin-top: 1px;
}

.recommend-tags :deep(.n-space) {
    opacity: 0.7;
}

.recommend-tags :deep(.n-tag) {
    cursor: pointer;
    transition: all 0.2s ease;
}

.recommend-tags :deep(.n-tag:hover) {
    opacity: 1;
    transform: translateY(-1px);
}

/* 备注区域 */
.remark-section {
    margin-top: 12px;
}

.remark-card {
    border: 1px solid var(--n-border-color);
}

.remark-header {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 500;
}

.remark-input :deep(.n-input__textarea-el) {
    resize: vertical;
}

/* 底部提示 */
.bottom-tips {
    padding: 6px 12px;
    text-align: center;
    background: var(--n-card-color);
    border-top: 1px solid var(--n-border-color);
}

.save-tip {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    font-size: 12px;
}

.tip-icon {
    font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 768px) {
    .editor-layout {
        flex-direction: column;
        gap: 12px;
    }

    .editor-right {
        width: 100%;
    }

    .top-toolbar {
        padding: 12px 16px;
        flex-direction: column;
        gap: 12px;
        align-items: stretch;
    }

    .toolbar-left {
        justify-content: center;
    }

    .toolbar-right {
        justify-content: center;
    }

    .main-content {
        padding: 16px;
    }

    .page-title {
        font-size: 18px;
    }

    .recommend-tags {
        flex-direction: column;
        align-items: flex-start;
    }
}

@media (max-width: 480px) {
    .toolbar-left {
        flex-direction: column;
        gap: 8px;
    }

    .toolbar-right {
        flex-direction: column;
        gap: 8px;
    }

    .main-content {
        padding: 12px;
    }

    .note-form {
        gap: 16px;
    }

    .editor-layout {
        gap: 8px;
    }
}
</style>