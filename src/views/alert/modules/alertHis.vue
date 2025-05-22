<template>
  <n-drawer
    v-model:show="show"
    title="预警历史"
    :width="600"
    placement="right"
  >
    <n-space vertical size="large" style="padding: 16px 0">
      <div class="flex justify-between items-center">
        <n-text>预警历史记录</n-text>
        <n-button
          v-if="historyList.length > 0"
          type="error"
          size="small"
          @click="handleClearHistory"
        >
          清空历史
        </n-button>
      </div>

      <n-data-table
        :columns="columns"
        :data="historyList"
        :loading="loading"
        :pagination="pagination"
        @update:page="handlePageChange"
      />
    </n-space>
  </n-drawer>
</template>

<script setup lang="ts">
import { h, ref, reactive } from "vue";
import { NDrawer, NDataTable, NSpace, NButton, NText, useMessage, NTag } from "naive-ui";
import { fetchGetAlertHisList, fetchBatchDeleteAlertHis } from "@/service/api/alert/alertHis";

// 当前预警ID
const currentAlertId = ref(null);

// 抽屉显示状态
const show = ref(false);

// 消息提示
const message = useMessage();

// 表格数据
const loading = ref(false);
const historyList = ref([]);
const pagination = reactive({
  page: 1,
  pageSize: 10,
  itemCount: 0,
  showSizePicker: true,
  pageSizes: [10, 20, 30, 50],
});

// 表格列定义
const columns = [
  {
    title: "触发时间",
    key: "triggerTime",
    width: 160,
  },
  {
    title: "触发值",
    key: "triggerValue",
  },
  {
    title: "通知状态",
    key: "notifyStatus",
    render(row) {
      try {
        const notifyStatus = typeof row.notifyStatus === 'string' 
          ? JSON.parse(row.notifyStatus) 
          : row.notifyStatus;
          
        return Object.entries(notifyStatus).map(([key, value]) => {
          const typeMap = {
            SYSTEM: "系统",
            EMAIL: "邮件",
            SMS: "短信",
          };
          const statusColorMap = {
            SUCCESS: "success",
            FAILED: "error",
            PENDING: "warning",
          };
          const typeName = typeMap[key] || key;
          const statusType = statusColorMap[value] || "default";
          
          return h(
            NTag,
            {
              style: {
                marginRight: "6px",
              },
              type: statusType,
              size: "small",
              bordered: false,
            },
            { default: () => `${typeName}: ${value}` }
          );
        });
      } catch (e) {
        return row.notifyStatus;
      }
    },
  },
  {
    title: "备注",
    key: "remark",
    ellipsis: true,
  },
];

// 加载预警历史列表
const loadHistoryList = async () => {
  if (!currentAlertId.value) return;
  
  loading.value = true;
  try {
    // 模拟API响应
    setTimeout(() => {
      historyList.value = [
        {
          id: 1,
          triggerTime: "2023-12-05 10:30:45",
          triggerValue: "50123.45",
          notifyStatus: '{"SYSTEM":"SUCCESS","EMAIL":"SUCCESS"}',
          remark: "BTC价格触发预警"
        },
        {
          id: 2,
          triggerTime: "2023-12-06 14:20:10",
          triggerValue: "49856.78",
          notifyStatus: '{"SYSTEM":"SUCCESS","EMAIL":"FAILED"}',
          remark: "BTC价格触发预警"
        }
      ];
      pagination.itemCount = 2;
      loading.value = false;
    }, 500);
    
    // 实际API调用
    // const response = await fetchGetAlertHisList({
    //   alertId: currentAlertId.value,
    //   pageNum: pagination.page,
    //   pageSize: pagination.pageSize,
    // });
    // 
    // historyList.value = response.data.rows;
    // pagination.itemCount = response.data.total;
  } catch (error) {
    message.error("加载预警历史失败");
    loading.value = false;
  }
};

// 页码变化处理
const handlePageChange = (page) => {
  pagination.page = page;
  loadHistoryList();
};

// 清空历史记录
const handleClearHistory = async () => {
  try {
    // 实际API调用
    // await fetchBatchDeleteAlertHis([currentAlertId.value]);
    
    // 模拟API响应
    setTimeout(() => {
      message.success("历史记录已清空");
      historyList.value = [];
      pagination.itemCount = 0;
    }, 500);
  } catch (error) {
    message.error("清空历史记录失败");
  }
};

// 打开抽屉
const open = (alertId) => {
  currentAlertId.value = alertId;
  show.value = true;
  pagination.page = 1;
  loadHistoryList();
};

// 对外暴露方法
defineExpose({
  open,
});
</script>

<style>
</style>