<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import { NDrawer, NDrawerContent, NForm, NFormItem, NInput, NSelect, NSwitch, NButton, NSpace, NAlert, NIcon } from 'naive-ui';
import { useFormRules, useNaiveForm } from '@/hooks/common/form';
import {
    fetchCreateUserExchangeApi,
    fetchUpdateUserExchangeApi,
    fetchGetUserExchangeApiDetail
} from '@/service/api/conn/userapi/userExchangeApi';

defineOptions({
    name: 'UserExchangeApiOperateDrawer'
});

interface Props {
    /** 抽屉可见性 */
    visible: boolean;
    /** 操作类型 */
    operateType: AntDesign.TableOperateType;
    /** 编辑的表格行数据 */
    rowData?: Api.Conn.UserExchangeApi | null;
    /** 交易所选项 */
    exchangeOptions: Api.Conn.ExchangeOption[];
}

interface Emits {
    (e: 'update:visible', visible: boolean): void;
    (e: 'submitted'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const visible = computed({
    get() {
        return props.visible;
    },
    set(visible) {
        emit('update:visible', visible);
    }
});

const title = computed(() => {
    const titles: Record<AntDesign.TableOperateType, string> = {
        add: '新增用户API配置',
        edit: '编辑用户API配置'
    };
    return titles[props.operateType];
});

type Model = Pick<
  Api.Conn.UserExchangeApi,
  'exchangeCode' | 'apiKey' | 'secretKey' | 'passphrase' | 'projectId' | 'projectName' | 'remark'
>;

const model: Model = reactive(createDefaultModel());

function createDefaultModel(): Model {
  return {
    exchangeCode: '',
    apiKey: '',
    secretKey: '',
    passphrase: '',
    projectId: '',
    projectName: '',
    remark: ''
  };
}

type RuleKey = Extract<keyof Model, 'exchangeCode' | 'apiKey' | 'secretKey'>;

const { createRequiredRule } = useFormRules();

const rules: Record<RuleKey, App.Global.FormRule> = {
  exchangeCode: createRequiredRule('请选择交易所'),
  apiKey: createRequiredRule('请输入API Key'),
  secretKey: createRequiredRule('请输入Secret Key')
};

const { formRef, validate, restoreValidation } = useNaiveForm();

// 交易所选项
const exchangeSelectOptions = computed(() =>
    props.exchangeOptions.map(opt => ({
        label: opt.label,
        value: opt.value
    }))
);


// 是否需要Passphrase
const needsPassphrase = computed(() => {
    const exchangesNeedingPassphrase = ['okx', 'coinbase'];
    return exchangesNeedingPassphrase.includes(model.exchangeCode);
});

// 获取选中交易所的配置
const selectedExchangeConfig = computed(() => {
    return props.exchangeOptions.find(opt => opt.value === model.exchangeCode);
});

function handleInitModel() {
    Object.assign(model, createDefaultModel());

    if (props.operateType === 'edit' && props.rowData) {
        Object.assign(model, props.rowData);
    }
}

function closeDrawer() {
    visible.value = false;
}

async function handleSubmit() {
    await validate();

    const functions = {
        add: fetchCreateUserExchangeApi,
        edit: fetchUpdateUserExchangeApi
    };

    // 提交数据时默认设置状态为启用
    const submitData = {
        ...model,
        status: '1' // 默认启用状态
    };

    const { error } = await functions[props.operateType](submitData);

    if (!error) {
        window.$message?.success(`${props.operateType === 'add' ? '新增' : '编辑'}成功`);
        closeDrawer();
        emit('submitted');
    }
}

watch(visible, () => {
    if (visible.value) {
        handleInitModel();
        restoreValidation();
    }
});

// 监听交易所变化，自动设置项目名称
watch(() => model.exchangeCode, (newValue) => {
    if (newValue && !model.projectName) {
        const config = props.exchangeOptions.find(opt => opt.value === newValue);
        if (config) {
            model.projectName = `${config.label}主账户`;
        }
    }
});
</script>

<template>
    <NDrawer v-model:show="visible" :width="640" :closable="false">
        <NDrawerContent :title="title" :native-scrollbar="false" closable>
            <NForm ref="formRef" :model="model" :rules="rules" label-placement="left" :label-width="100">
                <!-- 基础信息 -->
                <div class="mb-18px">
                    <div class="mb-12px text-16px font-bold">基础信息</div>

                    <NFormItem label="交易所" path="exchangeCode">
                        <NSelect v-model:value="model.exchangeCode" :options="exchangeSelectOptions"
                            placeholder="请选择交易所">
                            <template #option="{ node, option }">
                                <div class="flex items-center gap-8px">
                                    <span v-if="selectedExchangeConfig?.icon" style="font-size: 16px">
                                        {{ selectedExchangeConfig.icon }}
                                    </span>
                                    <span>{{ option.label }}</span>
                                </div>
                            </template>
                        </NSelect>
                    </NFormItem>

                    <NFormItem label="项目名称" path="projectName">
                        <NInput v-model:value="model.projectName" placeholder="请输入项目名称，如：主账户" />
                    </NFormItem>

                    <NFormItem label="项目ID" path="projectId">
                        <NInput v-model:value="model.projectId" placeholder="请输入项目ID（可选）" />
                    </NFormItem>
                </div>

                <!-- API配置 -->
                <div class="mb-18px">
                    <div class="mb-12px text-16px font-bold">API配置</div>

                    <!-- 安全提示 -->
                    <NAlert type="warning" class="mb-12px">
                        <template #icon>
                            <NIcon>
                                <icon-material-symbols:security />
                            </NIcon>
                        </template>
                        请确保API密钥来源可靠，建议只开启必要的权限（如：读取、交易），不要开启提现权限
                    </NAlert>

                    <NFormItem label="API Key" path="apiKey">
                        <NInput v-model:value="model.apiKey" type="password" show-password-on="click"
                            placeholder="请输入API Key" />
                    </NFormItem>

                    <NFormItem label="Secret Key" path="secretKey">
                        <NInput v-model:value="model.secretKey" type="password" show-password-on="click"
                            placeholder="请输入Secret Key" />
                    </NFormItem>

                    <NFormItem v-if="needsPassphrase" label="Passphrase" path="passphrase">
                        <NInput v-model:value="model.passphrase" type="password" show-password-on="click"
                            placeholder="请输入Passphrase" />
                        <template #feedback>
                            <span class="text-12px text-gray-500">
                                {{ selectedExchangeConfig?.label }} 需要Passphrase进行身份验证
                            </span>
                        </template>
                    </NFormItem>
                </div>

                <!-- 其他设置 -->
                <div class="mb-18px">
                    <div class="mb-12px text-16px font-bold">其他设置</div>

                    <NFormItem label="备注" path="remark">
                        <NInput v-model:value="model.remark" type="textarea" :rows="3" placeholder="请输入备注信息" />
                    </NFormItem>
                </div>
            </NForm>

            <template #footer>
                <NSpace justify="end">
                    <NButton @click="closeDrawer">取消</NButton>
                    <NButton type="primary" @click="handleSubmit">确定</NButton>
                </NSpace>
            </template>
        </NDrawerContent>
    </NDrawer>
</template>

<style scoped></style>