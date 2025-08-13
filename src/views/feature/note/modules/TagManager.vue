<template>
  <n-modal v-model:show="showModal" preset="dialog" title="标签管理" style="width: 800px">
    <div class="tag-manager">
      <!-- 添加标签表单 -->
      <n-card title="添加标签" size="small" class="add-form">
        <n-form
          ref="formRef"
          :model="formData"
          :rules="formRules"
          inline
          label-placement="left"
        >
          <n-form-item label="标签名称" path="tagName">
            <n-input
              v-model:value="formData.tagName"
              placeholder="请输入标签名称"
              style="width: 150px"
            />
          </n-form-item>
          <n-form-item label="标签颜色" path="tagColor">
            <n-color-picker
              v-model:value="formData.tagColor"
              :modes="['hex']"
              style="width: 100px"
            />
          </n-form-item>
          <n-form-item>
            <n-space>
              <n-button
                type="primary"
                :loading="saving"
                @click="handleSave"
              >
                {{ editingId ? '更新' : '添加' }}
              </n-button>
              <n-button v-if="editingId" @click="handleCancelEdit">
                取消
              </n-button>
            </n-space>
          </n-form-item>
        </n-form>
      </n-card>

      <!-- 标签列表 -->
      <n-card title="标签列表" size="small" class="list-card">
        <template #header-extra>
          <n-button size="small" @click="handleCleanup">
            清理无用标签
          </n-button>
        </template>
        <n-data-table
          :columns="columns"
          :data="tagList"
          :loading="loading"
          :pagination="false"
          size="small"
        />
      </n-card>
    </div>

    <template #action>
      <n-button @click="handleClose">关闭</n-button>
    </template>
  </n-modal>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, h } from 'vue';
import { useMessage, type FormInst, type FormRules, type DataTableColumns } from 'naive-ui';
import {
  getTagList,
  createTag,
  updateTag,
  deleteTag,
  cleanupTags
} from '@/service/api/feature/note';

interface Props {
  show: boolean;
}

interface Emits {
  (e: 'update:show', value: boolean): void;
  (e: 'refresh'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();
const message = useMessage();

// 响应式数据
const loading = ref(false);
const saving = ref(false);
const formRef = ref<FormInst>();
const tagList = ref<Api.Note.Tag[]>([]);
const editingId = ref<number>();

const showModal = computed({
  get: () => props.show,
  set: (value) => emit('update:show', value)
});

// 表单数据
const formData = ref<Api.Note.TagForm>({
  tagName: '',
  tagColor: '#1890ff'
});

// 表单验证规则
const formRules: FormRules = {
  tagName: [
    { required: true, message: '请输入标签名称', trigger: 'blur' },
    { min: 1, max: 50, message: '标签名称长度在1到50个字符', trigger: 'blur' }
  ],
  tagColor: [
    { required: true, message: '请选择标签颜色', trigger: 'change' }
  ]
};

// 表格列定义
const columns: DataTableColumns<Api.Note.Tag> = [
  {
    title: '标签名称',
    key: 'tagName',
    width: 120,
    render: (row) => h('n-tag', {
      color: { color: row.tagColor, textColor: '#fff' },
      size: 'small'
    }, row.tagName)
  },
  {
    title: '标签颜色',
    key: 'tagColor',
    width: 100,
    render: (row) => h('div', {
      style: {
        width: '20px',
        height: '20px',
        backgroundColor: row.tagColor,
        borderRadius: '4px',
        display: 'inline-block'
      }
    })
  },
  {
    title: '使用次数',
    key: 'useCount',
    width: 100,
    sorter: (a, b) => a.useCount - b.useCount
  },
  {
    title: '创建时间',
    key: 'createTime',
    width: 160,
    render: (row) => new Date(row.createTime).toLocaleString()
  },
  {
    title: '操作',
    key: 'actions',
    width: 120,
    render: (row) => [
      h('n-button', {
        size: 'small',
        type: 'primary',
        quaternary: true,
        onClick: () => handleEdit(row)
      }, '编辑'),
      h('n-popconfirm', {
        onPositiveClick: () => handleDelete(row.id)
      }, {
        trigger: () => h('n-button', {
          size: 'small',
          type: 'error',
          quaternary: true,
          style: { marginLeft: '8px' }
        }, '删除'),
        default: () => '确定要删除这个标签吗？'
      })
    ]
  }
];

// 数据加载
const loadTagList = async () => {
  loading.value = true;
  try {
    const res = await getTagList();
    tagList.value = res || [];
  } catch (error) {
    console.error('获取标签列表失败', error);
    message.error('获取标签列表失败');
  } finally {
    loading.value = false;
  }
};

// 事件处理
const handleSave = async () => {
  if (!formRef.value) return;
  
  try {
    await formRef.value.validate();
    saving.value = true;
    
    if (editingId.value) {
      await updateTag({ ...formData.value, id: editingId.value });
      message.success('更新成功');
    } else {
      await createTag(formData.value);
      message.success('添加成功');
    }
    
    handleCancelEdit();
    await loadTagList();
    emit('refresh');
  } catch (error) {
    console.error('保存失败', error);
    message.error('保存失败');
  } finally {
    saving.value = false;
  }
};

const handleEdit = (tag: Api.Note.Tag) => {
  editingId.value = tag.id;
  formData.value = {
    tagName: tag.tagName,
    tagColor: tag.tagColor
  };
};

const handleCancelEdit = () => {
  editingId.value = undefined;
  formData.value = {
    tagName: '',
    tagColor: '#1890ff'
  };
  formRef.value?.restoreValidation();
};

const handleDelete = async (id: number) => {
  try {
    await deleteTag([id]);
    message.success('删除成功');
    await loadTagList();
    emit('refresh');
  } catch (error) {
    console.error('删除失败', error);
    message.error('删除失败');
  }
};

const handleCleanup = async () => {
  try {
    const count = await cleanupTags();
    message.success(`清理了 ${count} 个无用标签`);
    await loadTagList();
    emit('refresh');
  } catch (error) {
    console.error('清理失败', error);
    message.error('清理失败');
  }
};

const handleClose = () => {
  showModal.value = false;
  handleCancelEdit();
};

// 监听弹窗显示状态
watch(
  () => props.show,
  (newValue) => {
    if (newValue) {
      loadTagList();
    }
  }
);

onMounted(() => {
  if (props.show) {
    loadTagList();
  }
});
</script>

<style scoped>
.tag-manager {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.add-form {
  margin-bottom: 16px;
}

.list-card {
  flex: 1;
}

:deep(.n-form-item) {
  margin-bottom: 0;
}
</style>