# 加密货币预警管理系统设计文档

## 1. 概述

加密货币预警管理系统是EasyOK平台的重要功能模块，旨在帮助用户监控加密货币的价格、涨跌幅、成交量和持仓等信息，当满足预设条件时及时发送通知，帮助用户把握交易时机、控制风险。

## 2. 功能需求

### 2.1 预警类型

系统支持以下四种主要预警类型：

1. **价格预警**：监控指定加密货币的价格变化
   - 大于等于（GTE）：价格大于等于设定值时触发
   - 小于等于（LTE）：价格小于等于设定值时触发
   - 突破（BREAK_ABOVE）：价格首次突破设定值时触发
   - 跌破（BREAK_BELOW）：价格首次跌破设定值时触发

2. **涨跌幅预警**：监控指定加密货币的涨跌幅度
   - 上涨超过（RISE_ABOVE）：涨幅超过设定百分比时触发
   - 下跌超过（FALL_BELOW）：跌幅超过设定百分比时触发

3. **成交量预警**：监控指定加密货币的成交量
   - 大于等于（GTE）：成交量大于等于设定值时触发
   - 小于等于（LTE）：成交量小于等于设定值时触发

4. **持仓预警**：监控用户的持仓情况
   - 大于等于（GTE）：持仓数量大于等于设定值时触发
   - 小于等于（LTE）：持仓数量小于等于设定值时触发
   - 增加超过（INCREASE_ABOVE）：持仓增加超过设定值时触发
   - 减少超过（DECREASE_BELOW）：持仓减少超过设定值时触发

### 2.2 通知方式

系统支持多种通知方式，用户可根据需要选择一种或多种：

1. **系统通知**：通过平台内部通知系统发送消息
2. **邮件通知**：发送通知邮件至用户绑定的邮箱
3. **短信通知**：发送短信通知至用户绑定的手机号码

### 2.3 主要功能

1. **预警管理**：
   - 创建预警：设置预警名称、币种/交易对、预警类型、条件、阈值、通知方式等
   - 编辑预警：修改已创建的预警设置
   - 删除预警：删除不需要的预警
   - 启用/停用预警：临时启用或停用预警，无需删除

2. **预警历史**：
   - 查看预警触发历史记录
   - 查看每次触发时的详细信息（触发时间、触发值、通知状态等）

3. **通知设置**：
   - 配置各通知方式的接收设置
   - 设置免打扰时段
   - 设置通知频率限制

4. **预警模板**：
   - 使用系统预设的预警模板快速创建预警
   - 将自定义预警保存为模板供后续使用

## 3. 数据库设计

### 3.1 预警表（crypto_alert）

存储用户创建的预警信息。

| 字段名 | 类型 | 说明 |
|-------|------|------|
| id | bigint(20) | 预警ID，主键 |
| user_id | bigint(20) | 用户ID |
| alert_name | varchar(100) | 预警名称 |
| inst_id | varchar(50) | 币种/交易对 |
| alert_type | varchar(20) | 预警类型 |
| condition | varchar(20) | 条件 |
| threshold | decimal(20,8) | 阈值 |
| notify_types | varchar(100) | 通知方式 |
| exchange_id | bigint(20) | 交易所ID |
| trigger_count | int(11) | 触发次数 |
| last_trigger_time | datetime | 最后触发时间 |
| status | char(1) | 状态（0：停用，1：启用） |
| remark | varchar(500) | 备注 |
| del_flag | char(1) | 删除标志 |
| create_by | varchar(64) | 创建者 |
| create_time | datetime | 创建时间 |
| update_by | varchar(64) | 更新者 |
| update_time | datetime | 更新时间 |

### 3.2 预警触发历史记录表（crypto_alert_history）

记录预警触发的历史信息。

| 字段名 | 类型 | 说明 |
|-------|------|------|
| id | bigint(20) | 历史记录ID，主键 |
| alert_id | bigint(20) | 关联的预警ID |
| user_id | bigint(20) | 用户ID |
| trigger_time | datetime | 触发时间 |
| trigger_value | decimal(20,8) | 触发时的数值 |
| notify_status | varchar(100) | 通知状态(JSON) |
| remark | varchar(500) | 备注 |
| create_time | datetime | 创建时间 |

### 3.3 预警通知设置表（crypto_alert_notify_config）

存储用户的通知方式配置。

| 字段名 | 类型 | 说明 |
|-------|------|------|
| id | bigint(20) | 配置ID，主键 |
| user_id | bigint(20) | 用户ID |
| notify_type | varchar(20) | 通知类型 |
| notify_target | varchar(100) | 通知目标 |
| frequency_limit | int(11) | 频率限制 |
| quiet_hours_start | time | 免打扰开始时间 |
| quiet_hours_end | time | 免打扰结束时间 |
| status | char(1) | 状态 |
| remark | varchar(500) | 备注 |
| create_by | varchar(64) | 创建者 |
| create_time | datetime | 创建时间 |
| update_by | varchar(64) | 更新者 |
| update_time | datetime | 更新时间 |

### 3.4 预警模板表（crypto_alert_template）

存储预警模板。

| 字段名 | 类型 | 说明 |
|-------|------|------|
| id | bigint(20) | 模板ID，主键 |
| template_name | varchar(100) | 模板名称 |
| alert_type | varchar(20) | 预警类型 |
| condition | varchar(20) | 条件 |
| threshold | decimal(20,8) | 阈值 |
| notify_types | varchar(100) | 通知方式 |
| is_system | char(1) | 是否系统模板 |
| status | char(1) | 状态 |
| remark | varchar(500) | 备注 |
| create_by | varchar(64) | 创建者 |
| create_time | datetime | 创建时间 |
| update_by | varchar(64) | 更新者 |
| update_time | datetime | 更新时间 |

## 4. 接口设计

### 4.1 预警管理接口

#### 4.1.1 获取预警列表

- **接口路径**：`/api/crypto/alert/list`
- **请求方式**：GET
- **请求参数**：
  ```json
  {
    "pageNum": 1,
    "pageSize": 10,
    "alertType": "PRICE",  // 可选，筛选预警类型
    "instId": "BTC-USDT",  // 可选，筛选币种/交易对
    "status": "1"          // 可选，筛选状态
  }
  ```
- **响应结果**：
  ```json
  {
    "code": 200,
    "msg": "操作成功",
    "data": {
      "rows": [
        {
          "id": 1,
          "alertName": "BTC价格预警",
          "instId": "BTC-USDT",
          "alertType": "PRICE",
          "condition": "GTE",
          "threshold": 50000.00,
          "notifyTypes": ["SYSTEM", "EMAIL"],
          "status": "1",
          "createTime": "2023-12-01 10:00:00",
          "remark": "当BTC价格大于等于50000USD时触发预警"
        }
      ],
      "total": 1
    }
  }
  ```

#### 4.1.2 创建预警

- **接口路径**：`/api/crypto/alert`
- **请求方式**：POST
- **请求参数**：
  ```json
  {
    "alertName": "BTC价格预警",
    "instId": "BTC-USDT",
    "alertType": "PRICE",
    "condition": "GTE",
    "threshold": 50000.00,
    "notifyTypes": ["SYSTEM", "EMAIL"],
    "status": "1",
    "remark": "当BTC价格大于等于50000USD时触发预警"
  }
  ```
- **响应结果**：
  ```json
  {
    "code": 200,
    "msg": "操作成功",
    "data": {
      "id": 1
    }
  }
  ```

#### 4.1.3 更新预警

- **接口路径**：`/api/crypto/alert`
- **请求方式**：PUT
- **请求参数**：
  ```json
  {
    "id": 1,
    "alertName": "BTC价格预警(修改)",
    "instId": "BTC-USDT",
    "alertType": "PRICE",
    "condition": "GTE",
    "threshold": 55000.00,
    "notifyTypes": ["SYSTEM", "EMAIL"],
    "status": "1",
    "remark": "当BTC价格大于等于55000USD时触发预警"
  }
  ```
- **响应结果**：
  ```json
  {
    "code": 200,
    "msg": "操作成功"
  }
  ```

#### 4.1.4 删除预警

- **接口路径**：`/api/crypto/alert/{ids}`
- **请求方式**：DELETE
- **请求参数**：无（id在路径中）
- **响应结果**：
  ```json
  {
    "code": 200,
    "msg": "操作成功"
  }
  ```

#### 4.1.5 获取预警详情

- **接口路径**：`/api/crypto/alert/{id}`
- **请求方式**：GET
- **请求参数**：无（id在路径中）
- **响应结果**：
  ```json
  {
    "code": 200,
    "msg": "操作成功",
    "data": {
      "id": 1,
      "alertName": "BTC价格预警",
      "instId": "BTC-USDT",
      "alertType": "PRICE",
      "condition": "GTE",
      "threshold": 50000.00,
      "notifyTypes": ["SYSTEM", "EMAIL"],
      "status": "1",
      "createTime": "2023-12-01 10:00:00",
      "remark": "当BTC价格大于等于50000USD时触发预警"
    }
  }
  ```

### 4.2 预警历史接口

#### 4.2.1 获取预警历史列表

- **接口路径**：`/api/crypto/alert/history/list`
- **请求方式**：GET
- **请求参数**：
  ```json
  {
    "pageNum": 1,
    "pageSize": 10,
    "alertId": 1,           // 可选，筛选预警ID
    "startTime": "2023-12-01", // 可选，开始时间
    "endTime": "2023-12-31"   // 可选，结束时间
  }
  ```
- **响应结果**：
  ```json
  {
    "code": 200,
    "msg": "操作成功",
    "data": {
      "rows": [
        {
          "id": 1,
          "alertId": 1,
          "triggerTime": "2023-12-01 12:34:56",
          "triggerValue": 50100.00,
          "notifyStatus": {
            "SYSTEM": "SUCCESS",
            "EMAIL": "SUCCESS"
          }
        }
      ],
      "total": 1
    }
  }
  ```

### 4.3 通知设置接口

#### 4.3.1 获取通知设置

- **接口路径**：`/api/crypto/alert/notify/config/list`
- **请求方式**：GET
- **请求参数**：无
- **响应结果**：
  ```json
  {
    "code": 200,
    "msg": "操作成功",
    "data": [
      {
        "id": 1,
        "notifyType": "SYSTEM",
        "notifyTarget": "system",
        "frequencyLimit": 0,
        "quietHoursStart": null,
        "quietHoursEnd": null,
        "status": "1"
      },
      {
        "id": 2,
        "notifyType": "EMAIL",
        "notifyTarget": "example@example.com",
        "frequencyLimit": 10,
        "quietHoursStart": "22:00:00",
        "quietHoursEnd": "08:00:00",
        "status": "1"
      }
    ]
  }
  ```

#### 4.3.2 更新通知设置

- **接口路径**：`/api/crypto/alert/notify/config`
- **请求方式**：PUT
- **请求参数**：
  ```json
  {
    "id": 2,
    "notifyType": "EMAIL",
    "notifyTarget": "newemail@example.com",
    "frequencyLimit": 20,
    "quietHoursStart": "23:00:00",
    "quietHoursEnd": "07:00:00",
    "status": "1"
  }
  ```
- **响应结果**：
  ```json
  {
    "code": 200,
    "msg": "操作成功"
  }
  ```

### 4.4 预警模板接口

#### 4.4.1 获取预警模板列表

- **接口路径**：`/api/crypto/alert/template/list`
- **请求方式**：GET
- **请求参数**：
  ```json
  {
    "pageNum": 1,
    "pageSize": 10,
    "alertType": "PRICE"  // 可选，筛选预警类型
  }
  ```
- **响应结果**：
  ```json
  {
    "code": 200,
    "msg": "操作成功",
    "data": {
      "rows": [
        {
          "id": 1,
          "templateName": "BTC价格突破50000美元",
          "alertType": "PRICE",
          "condition": "BREAK_ABOVE",
          "threshold": 50000.00,
          "notifyTypes": ["SYSTEM", "EMAIL"],
          "isSystem": "1",
          "status": "1"
        }
      ],
      "total": 1
    }
  }
  ```

#### 4.4.2 使用模板创建预警

- **接口路径**：`/api/crypto/alert/template/apply/{templateId}`
- **请求方式**：POST
- **请求参数**：
  ```json
  {
    "instId": "BTC-USDT",
    "alertName": "自定义名称"  // 可选，不提供则使用模板名称
  }
  ```
- **响应结果**：
  ```json
  {
    "code": 200,
    "msg": "操作成功",
    "data": {
      "id": 2
    }
  }
  ```

## 5. 预警处理流程

1. **实时数据采集**：
   - 通过WebSocket或API实时获取加密货币价格、涨跌幅、成交量等数据
   - 针对持仓预警，需要实时监控用户的持仓变化

2. **预警条件检测**：
   - 系统定期或实时将采集到的数据与预警设置进行比对
   - 当满足预警条件时，记录触发事件并推送通知

3. **通知发送**：
   - 根据用户选择的通知方式发送通知
   - 遵循免打扰时段和频率限制的设置
   - 记录通知发送状态

4. **历史记录**：
   - 记录每次预警触发的详细信息
   - 包括触发时间、触发值、通知状态等

## 6. 系统优化考虑

1. **性能优化**：
   - 使用缓存存储频繁访问的预警设置
   - 批量处理预警检测，减少数据库访问
   - 实现分布式处理，提高系统吞吐量

2. **可扩展性**：
   - 支持新增预警类型和条件
   - 支持新增通知渠道
   - 模块化设计，便于功能扩展

3. **可靠性**：
   - 实现通知失败重试机制
   - 建立预警处理日志，便于问题排查
   - 设置处理超时检测，避免任务卡死

## 7. 未来功能规划

1. **复合预警条件**：支持多条件组合（如价格上涨超过5%且成交量增加50%时触发）
2. **智能预警建议**：基于市场分析和用户交易习惯，自动推荐预警设置
3. **预警数据分析**：提供预警触发统计和效果分析
4. **社区预警共享**：用户可以分享和订阅其他用户创建的预警模板
5. **移动端推送**：支持移动端App推送通知

## 8. 总结

加密货币预警管理系统为用户提供了灵活、高效的市场监控工具，帮助用户及时把握市场机会和规避风险。系统设计充分考虑了不同预警场景和用户需求，实现了完整的预警生命周期管理。后续将根据用户反馈持续优化系统功能和性能，提升用户体验。 