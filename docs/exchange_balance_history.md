 # 交易所账户余额变化曲线功能文档

## 1. 功能说明

该功能用于记录和统计用户在各个交易所账户的余额变化历史，支持生成余额变化曲线图表，帮助用户分析资产变动趋势。

主要功能包括：
- 定时记录用户交易所账户余额快照
- 支持多交易所、多币种余额记录
- 提供余额变化趋势分析
- 支持按时间段查询余额历史
- 生成余额变化曲线图表

## 2. 接口说明

### 2.1 余额快照记录接口
- **接口路径**: `/api/exchange/balance/snapshot`
- **请求方式**: POST
- **功能**: 记录用户当前余额快照

### 2.2 余额历史查询接口
- **接口路径**: `/api/exchange/balance/history`
- **请求方式**: GET
- **功能**: 查询用户余额变化历史

### 2.3 余额曲线数据接口
- **接口路径**: `/api/exchange/balance/curve`
- **请求方式**: GET
- **功能**: 获取余额变化曲线数据

## 3. 请求/响应参数

### 3.1 余额快照记录请求参数

| 字段名 | 实体类字段名 | 类型 | 必填 | 说明 |
|--------|-------------|------|------|------|
| userId | userId | Long | 是 | 用户ID |
| exchangeId | exchangeId | Long | 是 | 交易所API配置ID |
| exchangeType | exchangeType | String | 是 | 交易所类型(okx/binance等) |
| accountType | accountType | String | 是 | 账户类型(spot/futures/margin) |
| currency | currency | String | 是 | 币种 |
| balance | balance | BigDecimal | 是 | 余额数量 |
| frozenBalance | frozenBalance | BigDecimal | 否 | 冻结余额 |
| usdValue | usdValue | BigDecimal | 否 | USD价值 |

### 3.2 余额历史查询请求参数

| 字段名 | 实体类字段名 | 类型 | 必填 | 说明 |
|--------|-------------|------|------|------|
| userId | userId | Long | 是 | 用户ID |
| exchangeId | exchangeId | Long | 否 | 交易所API配置ID |
| exchangeType | exchangeType | String | 否 | 交易所类型 |
| accountType | accountType | String | 否 | 账户类型 |
| currency | currency | String | 否 | 币种 |
| startTime | startTime | LocalDateTime | 否 | 开始时间 |
| endTime | endTime | LocalDateTime | 否 | 结束时间 |
| pageNum | pageNum | Integer | 否 | 页码 |
| pageSize | pageSize | Integer | 否 | 每页数量 |

### 3.3 响应参数

| 字段名 | 实体类字段名 | 类型 | 说明 |
|--------|-------------|------|------|
| id | rowId | Long | 记录ID |
| userId | userId | Long | 用户ID |
| exchangeId | exchangeId | Long | 交易所API配置ID |
| exchangeType | exchangeType | String | 交易所类型 |
| accountType | accountType | String | 账户类型 |
| currency | currency | String | 币种 |
| balance | balance | BigDecimal | 余额数量 |
| frozenBalance | frozenBalance | BigDecimal | 冻结余额 |
| usdValue | usdValue | BigDecimal | USD价值 |
| snapshotTime | snapshotTime | LocalDateTime | 快照时间 |
| createTime | createTime | LocalDateTime | 创建时间 |

## 4. 字段映射表格

| 中文字段名 | 实体类字段名 | 数据库字段名 | 类型 | 长度 | 说明 |
|-----------|-------------|-------------|------|------|------|
| 记录ID | rowId | row_id | BIGINT | 20 | 主键 |
| 用户ID | userId | user_id | BIGINT | 20 | 关联用户表 |
| 交易所API配置ID | exchangeId | exchange_id | BIGINT | 20 | 关联user_exchange_api表 |
| 交易所类型 | exchangeType | exchange_type | VARCHAR | 32 | okx/binance等 |
| 账户类型 | accountType | account_type | VARCHAR | 32 | spot/futures/margin |
| 币种 | currency | currency | VARCHAR | 16 | BTC/ETH/USDT等 |
| 余额数量 | balance | balance | DECIMAL | 36,18 | 可用余额 |
| 冻结余额 | frozenBalance | frozen_balance | DECIMAL | 36,18 | 冻结的余额 |
| USD价值 | usdValue | usd_value | DECIMAL | 24,6 | 按当时汇率计算的USD价值 |
| 快照时间 | snapshotTime | snapshot_time | DATETIME | - | 余额快照时间 |
| 创建者 | createBy | create_by | BIGINT | 20 | 系统字段 |
| 创建时间 | createTime | create_time | DATETIME | - | 系统字段 |
| 更新者 | updateBy | update_by | BIGINT | 20 | 系统字段 |
| 更新时间 | updateTime | update_time | DATETIME | - | 系统字段 |

## 5. 功能逻辑说明

### 5.1 余额快照记录逻辑
1. 定时任务每小时/每日触发余额快照采集
2. 遍历用户配置的所有交易所API
3. 调用各交易所API获取最新账户余额信息
4. 将余额信息按币种分别记录到余额历史表
5. 计算USD价值并存储（可选）

### 5.2 余额历史查询逻辑
1. 根据查询条件构建查询SQL
2. 支持按用户、交易所、账户类型、币种等维度筛选
3. 支持时间范围查询
4. 按时间倒序排列返回结果
5. 支持分页查询

### 5.3 余额曲线生成逻辑
1. 根据时间范围和精度要求采样数据点
2. 将余额数据按时间轴组织
3. 支持多币种余额对比
4. 支持总资产价值曲线（USD计价）
5. 返回适合前端图表组件的数据格式

## 6. 数据库设计

```sql
-- 交易所账户余额历史表
DROP TABLE IF EXISTS `tm_exchange_balance_history`;
CREATE TABLE `tm_exchange_balance_history` (
    `row_id` BIGINT(20) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `user_id` BIGINT(20) NOT NULL COMMENT '用户ID',
    `exchange_id` BIGINT(20) NOT NULL COMMENT '交易所API配置ID，关联user_exchange_api表',
    `exchange_type` VARCHAR(32) NOT NULL COMMENT '交易所类型(okx/binance/huobi等)',
    `account_type` VARCHAR(32) NOT NULL COMMENT '账户类型(spot现货/futures合约/margin杠杆)',
    `currency` VARCHAR(16) NOT NULL COMMENT '币种(BTC/ETH/USDT等)',
    `balance` DECIMAL(36,18) NOT NULL DEFAULT 0 COMMENT '可用余额',
    `frozen_balance` DECIMAL(36,18) NOT NULL DEFAULT 0 COMMENT '冻结余额',
    `total_balance` DECIMAL(36,18) NOT NULL DEFAULT 0 COMMENT '总余额(可用+冻结)',
    `usd_value` DECIMAL(24,6) NULL DEFAULT NULL COMMENT '按当时汇率计算的USD价值',
    `snapshot_time` DATETIME NOT NULL COMMENT '余额快照时间',
    `create_by` BIGINT(20) DEFAULT NULL COMMENT '创建者',
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_by` BIGINT(20) DEFAULT NULL COMMENT '更新者',
    `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`row_id`),
    INDEX `idx_user_exchange_currency` (`user_id`, `exchange_id`, `currency`),
    INDEX `idx_user_snapshot_time` (`user_id`, `snapshot_time`),
    INDEX `idx_exchange_type_currency` (`exchange_type`, `currency`),
    INDEX `idx_snapshot_time` (`snapshot_time`),
    CONSTRAINT `fk_balance_history_user_exchange` FOREIGN KEY (`exchange_id`) REFERENCES `user_exchange_api` (`row_id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='交易所账户余额历史记录表';
```

### 索引说明
- `idx_user_exchange_currency`: 支持按用户+交易所+币种快速查询
- `idx_user_snapshot_time`: 支持按用户+时间范围查询余额历史
- `idx_exchange_type_currency`: 支持按交易所类型+币种统计
- `idx_snapshot_time`: 支持按时间范围查询所有用户余额

## 7. 其他建议

### 7.1 数据采集策略
- 建议使用定时任务，避免过于频繁的API调用
- 可配置采集频率（1小时/4小时/1天）
- 错误重试机制和API限流处理
- 支持手动触发余额快照

### 7.2 数据存储优化
- 定期清理历史数据，避免表过大影响性能
- 可按月份分表存储历史数据
- 对于零余额的币种可选择不记录

### 7.3 前端展示建议
- 使用ECharts等图表库展示余额曲线
- 支持多时间范围切换（1天/1周/1月/3月/1年）
- 支持多币种对比和总资产视图
- 提供数据导出功能

### 7.4 扩展功能
- 余额异常变动预警
- 余额变化推送通知
- 收益率计算和分析
- 资产分布饼图统计