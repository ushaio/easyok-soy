-- ----------------------------
-- Table structure for exchange_asset_history
-- ----------------------------
DROP TABLE IF EXISTS `tm_assetval_his`;
CREATE TABLE `tm_assetval_his`  (
  `row_id` bigint NOT NULL COMMENT '主键ID',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `tenant_id` bigint NULL DEFAULT NULL COMMENT '租户号',
  `exchange_code` varchar(32) NOT NULL COMMENT '交易所代码(okx, binance等)',
  `account_id` varchar(255) NULL DEFAULT NULL COMMENT '交易所账户ID',
  `currency` varchar(16) NOT NULL DEFAULT 'USDT' COMMENT '计价货币',
  `total_asset` decimal(36, 18) NOT NULL COMMENT '总资产金额',
  `funding_wallet` decimal(36, 18) NULL DEFAULT NULL COMMENT '资金钱包余额',
  `trading_wallet` decimal(36, 18) NULL DEFAULT NULL COMMENT '交易钱包余额',
  `classic_wallet` decimal(36, 18) NULL DEFAULT NULL COMMENT '经典钱包余额',
  `earn_wallet` decimal(36, 18) NULL DEFAULT NULL COMMENT '赚币钱包余额',
  `change_24h` decimal(10, 4) NULL DEFAULT NULL COMMENT '24小时变化百分比',
  `change_amount_24h` decimal(36, 18) NULL DEFAULT NULL COMMENT '24小时变化金额',
  `record_time` datetime NOT NULL COMMENT '记录时间',
  `data_source` varchar(32) NULL DEFAULT 'api' COMMENT '数据来源(api, manual, sync)',
  `remark` varchar(500) NULL DEFAULT NULL COMMENT '备注',
  `create_dept` bigint NULL DEFAULT NULL COMMENT '创建部门',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `create_by` bigint NULL DEFAULT NULL COMMENT '创建人',
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `update_by` bigint NULL DEFAULT NULL COMMENT '更新人',
  `del_flag` int NULL DEFAULT 0 COMMENT '删除标志(0-正常 1-删除)',
  PRIMARY KEY (`row_id`) USING BTREE,
  INDEX `idx_user_exchange_time`(`user_id`, `exchange_code`, `record_time`) USING BTREE COMMENT '用户交易所时间索引',
  INDEX `idx_record_time`(`record_time`) USING BTREE COMMENT '记录时间索引',
  INDEX `idx_user_tenant`(`user_id`, `tenant_id`) USING BTREE COMMENT '用户租户索引'
) ENGINE = InnoDB  SET = utf8mb3 COLLATE = utf8mb3_general_ci COMMENT = '交易所资产变化历史记录表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- 示例数据插入
-- ----------------------------
INSERT INTO `exchange_asset_history` VALUES
(1900000000000000001, 1, 0, 'okx', '123456', 'USDT', 10000.500000000000000000, 5000.250000000000000000, 3000.150000000000000000, 1500.100000000000000000, 500.000000000000000000, 2.5000, 245.123000000000000000, '2025-01-15 10:00:00', 'api', '定时任务记录', 103, '2025-01-15 10:00:00', 1, '2025-01-15 10:00:00', 1, 0),
(1900000000000000002, 1, 0, 'okx', '123456', 'USDT', 10245.623000000000000000, 5100.375000000000000000, 3050.248000000000000000, 1545.000000000000000000, 550.000000000000000000, 2.4500, 245.123000000000000000, '2025-01-15 10:10:00', 'api', '定时任务记录', 103, '2025-01-15 10:10:00', 1, '2025-01-15 10:10:00', 1, 0);

-- ----------------------------
-- 创建视图用于资产统计曲线显示
-- ----------------------------
CREATE OR REPLACE VIEW `v_asset_trend_chart` AS
SELECT
  `user_id`,
  `tenant_id`,
  `exchange_code`,
  `currency`,
  DATE_FORMAT(`record_time`, '%Y-%m-%d %H:%i') AS `time_point`,
  `total_asset`,
  `change_24h`,
  `change_amount_24h`,
  `funding_wallet`,
  `trading_wallet`,
  `classic_wallet`,
  `earn_wallet`,
  ROW_NUMBER() OVER (PARTITION BY `user_id`, `exchange_code`, DATE_FORMAT(`record_time`, '%Y-%m-%d %H:%i') ORDER BY `record_time` DESC) AS `rn`
FROM `exchange_asset_history`
WHERE `del_flag` = 0
ORDER BY `user_id`, `exchange_code`, `record_time`;

-- ----------------------------
-- 查询最近24小时资产趋势的示例SQL
-- ----------------------------
/*
-- 查询指定用户最近24小时的资产趋势
SELECT
  time_point,
  total_asset,
  change_24h,
  funding_wallet,
  trading_wallet,
  classic_wallet,
  earn_wallet
FROM v_asset_trend_chart
WHERE user_id = 1
  AND exchange_code = 'okx'
  AND currency = 'USDT'
  AND rn = 1
  AND time_point >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
ORDER BY time_point;

-- 查询指定用户最近7天的资产趋势（每小时一个点）
SELECT
  time_point,
  total_asset,
  change_24h
FROM v_asset_trend_chart
WHERE user_id = 1
  AND exchange_code = 'okx'
  AND currency = 'USDT'
  AND rn = 1
  AND time_point >= DATE_SUB(NOW(), INTERVAL 7 DAY)
ORDER BY time_point;

-- 查询指定用户最近30天的资产趋势（每天一个点）
SELECT
  DATE_FORMAT(record_time, '%Y-%m-%d') AS date_point,
  AVG(total_asset) AS avg_total_asset,
  MAX(total_asset) AS max_total_asset,
  MIN(total_asset) AS min_total_asset
FROM exchange_asset_history
WHERE user_id = 1
  AND exchange_code = 'okx'
  AND currency = 'USDT'
  AND del_flag = 0
  AND record_time >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY DATE_FORMAT(record_time, '%Y-%m-%d')
ORDER BY date_point;
*/
