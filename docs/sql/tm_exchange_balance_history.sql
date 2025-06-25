 -- 交易所账户余额历史记录表
-- 用于统计交易所账户余额变化曲线
-- 作者: EasyOK系统
-- 创建时间: 2025-01-22

DROP TABLE IF EXISTS `tm_exchange_balance_history`;
CREATE TABLE `tm_exchange_balance_history` (
    `row_id` BIGINT(20) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `user_id` BIGINT(20) NOT NULL COMMENT '用户ID',
    `exchange_id` BIGINT(20) NOT NULL COMMENT '交易所API配置ID，关联user_exchange_api表',
    `exchange_type` VARCHAR(32) NOT NULL COMMENT '交易所类型(okx/binance/huobi等)',
    `account_type` VARCHAR(32) NOT NULL COMMENT '账户类型(spot现货/futures合约/margin杠杆)',
    `currency` VARCHAR(16) NOT NULL COMMENT '币种(BTC/ETH/USDT等)',
    `balance` DECIMAL(36,18) NOT NULL DEFAULT 0 COMMENT '可用余额数量',
    `frozen_balance` DECIMAL(36,18) NOT NULL DEFAULT 0 COMMENT '冻结余额数量',
    `total_balance` DECIMAL(36,18) NOT NULL DEFAULT 0 COMMENT '总余额数量(可用+冻结)',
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
    INDEX `idx_exchange_account_type` (`exchange_type`, `account_type`),
    CONSTRAINT `fk_balance_history_user_exchange` FOREIGN KEY (`exchange_id`) REFERENCES `user_exchange_api` (`row_id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='交易所账户余额历史记录表-用于统计余额变化曲线';

-- 创建触发器，自动计算总余额
DELIMITER //
CREATE TRIGGER `tr_balance_history_total_balance` 
BEFORE INSERT ON `tm_exchange_balance_history`
FOR EACH ROW
BEGIN
    SET NEW.total_balance = NEW.balance + NEW.frozen_balance;
END//
DELIMITER ;

-- 创建触发器，更新时自动计算总余额
DELIMITER //
CREATE TRIGGER `tr_balance_history_total_balance_update` 
BEFORE UPDATE ON `tm_exchange_balance_history`
FOR EACH ROW
BEGIN
    SET NEW.total_balance = NEW.balance + NEW.frozen_balance;
END//
DELIMITER ;

-- 索引说明:
-- idx_user_exchange_currency: 支持按用户+交易所+币种快速查询余额历史
-- idx_user_snapshot_time: 支持按用户+时间范围查询，用于生成余额曲线
-- idx_exchange_type_currency: 支持按交易所类型+币种统计分析
-- idx_snapshot_time: 支持按时间范围查询所有用户余额，用于系统级统计
-- idx_exchange_account_type: 支持按交易所类型+账户类型查询

-- 示例数据插入
INSERT INTO `tm_exchange_balance_history` (
    `user_id`, `exchange_id`, `exchange_type`, `account_type`, `currency`, 
    `balance`, `frozen_balance`, `usd_value`, `snapshot_time`, `create_by`
) VALUES 
(1, 1893299562525753345, 'okx', 'spot', 'USDT', 1000.500000, 0.000000, 1000.50, NOW(), 103),
(1, 1893299562525753345, 'okx', 'spot', 'BTC', 0.025000, 0.000000, 2500.00, NOW(), 103),
(1, 1893299562525753345, 'okx', 'futures', 'USDT', 5000.000000, 100.000000, 5100.00, NOW(), 103);