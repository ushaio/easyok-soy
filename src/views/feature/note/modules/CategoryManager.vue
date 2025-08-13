<template>
    <n-modal v-model:show="showModal" preset="dialog" title="分类管理" style="width: 800px">
        <div class="category-manager">
            <!-- 添加分类表单 -->
            <n-card title="添加分类" size="small" class="add-form">
                <n-form ref="formRef" :model="formData" :rules="formRules" inline label-placement="left">
                    <n-form-item label="分类名称" path="categoryName">
                        <n-input v-model:value="formData.categoryName" placeholder="请输入分类名称" style="width: 150px" />
                    </n-form-item>
                    <n-form-item label="分类编码" path="categoryCode">
                        <n-input v-model:value="formData.categoryCode" placeholder="请输入分类编码" style="width: 150px" />
                    </n-form-item>
                    <n-form-item label="描述" path="description">
                        <n-input v-model:value="formData.description" placeholder="请输入描述" style="width: 200px" />
                    </n-form-item>
                    <n-form-item>
                        <n-space>
                            <n-button type="primary" :loading="saving" @click="handleSave">
                                {{ editingId ? '更新' : '添加' }}
                            </n-button>
                            <n-button v-if="editingId" @click="handleCancelEdit">
                                取消
                            </n-button>
                        </n-space>
                    </n-form-item>
                </n-form>
            </n-card>

            <!-- 分类列表 -->
            <n-card title="分类列表" size="small" class="list-card">
                <n-data-table :columns="columns" :data="categoryList" :loading="loading" :pagination="false"
                    size="small" />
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
    getCategoryList,
    createCategory,
    updateCategory,
    deleteCategory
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
const categoryList = ref<Api.Note.Category[]>([]);
const editingId = ref<number>();

const showModal = computed({
    get: () => props.show,
    set: (value) => emit('update:show', value)
});

// 表单数据
const formData = ref<Api.Note.CategoryForm>({
    categoryName: '',
    categoryCode: '',
    description: '',
    sortOrder: 0
});

// 表单验证规则
const formRules: FormRules = {
    categoryName: [
        { required: true, message: '请输入分类名称', trigger: 'blur' },
        { min: 1, max: 50, message: '分类名称长度在1到50个字符', trigger: 'blur' }
    ],
    categoryCode: [
        { required: true, message: '请输入分类编码', trigger: 'blur' },
        { min: 1, max: 50, message: '分类编码长度在1到50个字符', trigger: 'blur' },
        { pattern: /^[a-zA-Z0-9_-]+$/, message: '分类编码只能包含字母、数字、下划线和横线', trigger: 'blur' }
    ]
};

// 表格列定义
const columns: DataTableColumns<Api.Note.Category> = [
    {
        title: '分类名称',
        key: 'categoryName',
        width: 120
    },
    {
        title: '分类编码',
        key: 'categoryCode',
        width: 120
    },
    {
        title: '描述',
        key: 'description',
        ellipsis: {
            tooltip: true
        }
    },
    {
        title: '排序',
        key: 'sortOrder',
        width: 80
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
                default: () => '确定要删除这个分类吗？'
            })
        ]
    }
];

// 数据加载
const loadCategoryList = async () => {
    loading.value = true;
    try {
        const res = await getCategoryList();
        categoryList.value = res || [];
    } catch (error) {
        console.error('获取分类列表失败', error);
        message.error('获取分类列表失败');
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
            await updateCategory({ ...formData.value, id: editingId.value });
            message.success('更新成功');
        } else {
            await createCategory(formData.value);
            message.success('添加成功');
        }

        handleCancelEdit();
        await loadCategoryList();
        emit('refresh');
    } catch (error) {
        console.error('保存失败', error);
        message.error('保存失败');
    } finally {
        saving.value = false;
    }
};

const handleEdit = (category: Api.Note.Category) => {
    editingId.value = category.id;
    formData.value = {
        categoryName: category.categoryName,
        categoryCode: category.categoryCode,
        description: category.description || '',
        sortOrder: category.sortOrder
    };
};

const handleCancelEdit = () => {
    editingId.value = undefined;
    formData.value = {
        categoryName: '',
        categoryCode: '',
        description: '',
        sortOrder: 0
    };
    formRef.value?.restoreValidation();
};

const handleDelete = async (id: number) => {
    try {
        await deleteCategory([id]);
        message.success('删除成功');
        await loadCategoryList();
        emit('refresh');
    } catch (error) {
        console.error('删除失败', error);
        message.error('删除失败');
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
            loadCategoryList();
        }
    }
);

onMounted(() => {
    if (props.show) {
        loadCategoryList();
    }
});
</script>

<style scoped>
.category-manager {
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