<template>
  <div class="alert-container">
    <n-card title="预警通知" class="alert-card">
      <template #header-extra>
        <n-button type="primary" @click="openAddModal">
          <icon-ic-round-plus class="mr-1" />
          新增预警
        </n-button>
      </template>

      <!-- 预警列表 -->
      <n-data-table
        :columns="columns"
        :data="alertList"
        :loading="loading"
        :pagination="pagination"
        @update:page="handlePageChange"
      />

      <!-- 引入预警新增/编辑组件 -->
      <AlertAddEdit ref="alertAddEditRef" @refresh="loadAlertList" />

      <!-- 引入预警历史组件 -->
      <AlertHis ref="alertHisRef" />
    </n-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, h } from "vue";
import {
  NTag,
  NButton,
  NSpace,
  NPopconfirm,
  useMessage,
  NSwitch,
} from "naive-ui";
import {
  fetchGetAlertList,
  fetchCreateAlert,
  fetchUpdateAlert,
  fetchBatchDeleteAlert,
  fetchUpdateAlertStatus,
} from "@/service/api/alert/alert";
import AlertAddEdit from "./modules/alertAddEdit.vue";
import AlertHis from "./modules/alertHis.vue";

// 消息提示
const message = useMessage();

// 表格数据
const loading = ref(false);
const alertList = ref([]);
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
    title: "预警名称",
    key: "alertName",
  },
  {
    title: "币种/交易对",
    key: "instId",
  },
  {
    title: "预警类型",
    key: "alertType",
    render(row) {
      const typeMap = {
        PRICE: "价格预警",
        CHANGE: "涨跌幅预警",
        VOLUME: "成交量预警",
        POSITION: "持仓预警",
      };
      return h(
        NTag,
        {
          type: "info",
          bordered: false,
        },
        { default: () => typeMap[row.alertType] || row.alertType }
      );
    },
  },
  {
    title: "条件",
    key: "condition",
    render(row) {
      const conditionMap = {
        GTE: "大于等于",
        LTE: "小于等于",
        BREAK_ABOVE: "突破",
        BREAK_BELOW: "跌破",
        RISE_ABOVE: "上涨超过",
        FALL_BELOW: "下跌超过",
        INCREASE_ABOVE: "增加超过",
        DECREASE_BELOW: "减少超过",
      };

      // 根据不同预警类型显示不同的单位
      let unit = "";
      if (row.alertType === "CHANGE") {
        unit = "%";
      }

      return conditionMap[row.condition] + " " + row.threshold + unit;
    },
  },
  {
    title: "通知方式",
    key: "notifyTypes",
    render(row) {
      return row.notifyTypes.map((type) => {
        const typeMap = {
          SYSTEM: "系统通知",
          EMAIL: "邮件",
          SMS: "短信",
        };
        return h(
          NTag,
          {
            style: {
              marginRight: "6px",
            },
            type: "success",
            size: "small",
            bordered: false,
          },
          { default: () => typeMap[type] || type }
        );
      });
    },
  },
  {
    title: "状态",
    key: "status",
    render(row) {
      return h(NSwitch, {
        onUpdateValue: (value) => handleStatusChange(row.id, value),
      });
    },
  },
  {
    title: "创建时间",
    key: "createTime",
  },
  {
    title: "操作",
    key: "actions",
    render(row) {
      return h(NSpace, null, {
        default: () => [
          h(
            NButton,
            {
              quaternary: true,
              size: "small",
              type: "info",
              onClick: () => handleEdit(row),
            },
            { default: () => "编辑" }
          ),
          h(
            NButton,
            {
              quaternary: true,
              size: "small",
              type: "success",
              onClick: () => handleViewHistory(row),
            },
            { default: () => "历史" }
          ),
          h(
            NPopconfirm,
            {
              onPositiveClick: () => handleDelete(row.id),
            },
            {
              default: () => "确定要删除此预警吗？",
              trigger: () =>
                h(
                  NButton,
                  {
                    quaternary: true,
                    size: "small",
                    type: "error",
                  },
                  { default: () => "删除" }
                ),
            }
          ),
        ],
      });
    },
  },
];

// 预警状态切换
const handleStatusChange = async (id, status) => {
  try {
    await fetchUpdateAlertStatus(id, status);
    message.success("状态更新成功");
    loadAlertList();
  } catch (error) {
    message.error("状态更新失败");
  }
};

// 加载预警列表数据
const loadAlertList = async () => {
  loading.value = true;
  try {
    const res = await fetchGetAlertList({
      pageNum: pagination.page,
      pageSize: pagination.pageSize,
    });
    alertList.value = res.data.list;
  } catch (error) {
    message.error("加载预警列表失败");
    loading.value = false;
  }
};

// 页码变化处理
const handlePageChange = (page) => {
  pagination.page = page;
  loadAlertList();
};

// 查看预警历史
const handleViewHistory = (row) => {
  alertHisRef.value.open(row.id);
};

// 打开新增预警抽屉
const openAddModal = () => {
  alertAddEditRef.value.open();
};

// 编辑预警
const handleEdit = (row) => {
  alertAddEditRef.value.open(row);
};

// 删除预警
const handleDelete = async (id) => {
  try {
    await deleteAlert(id);
    message.success("删除成功");
    loadAlertList();
  } catch (error) {
    message.error("删除失败");
  }
};

// 引用子组件
const alertAddEditRef = ref(null);
const alertHisRef = ref(null);

onMounted(() => {
  loadAlertList();
});
</script>

<style scoped>

</style>
