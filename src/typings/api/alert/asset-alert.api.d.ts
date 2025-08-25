declare namespace Api {
  namespace AssetAlert {
    /** 资产预警 */
    interface AssetAlert {
      /** 主键ID */
      id: string;
      /** 预警名称 */
      alertName: string;
      /** 预警类型 */
      alertType: 'TOTAL_ASSET' | 'ASSET_CHANGE' | 'POSITION_RATIO' | 'PROFIT_LOSS';
      /** 条件 */
      condition: string;
      /** 阈值 */
      threshold: number;
      /** 币种(持仓比例预警时使用) */
      currency?: string;
      /** 通知方式 */
      notifyTypes: string[];
      /** 状态 */
      status: '0' | '1';
      /** 备注 */
      remark?: string;
      /** 创建时间 */
      createTime: string;
      /** 更新时间 */
      updateTime: string;
      /** 触发次数 */
      triggerCount?: number;
      /** 最后触发时间 */
      lastTriggerTime?: string;
    }

    /** 资产预警搜索参数 */
    interface AssetAlertSearchParams extends Common.PaginatingQueryRecord {
      /** 预警名称 */
      alertName?: string;
      /** 预警类型 */
      alertType?: string;
      /** 状态 */
      status?: string;
    }

    /** 资产预警列表 */
    type AssetAlertList = Common.PaginatingQueryRecord<AssetAlert>;

    /** 资产预警操作参数 */
    interface AssetAlertOperateParams {
      /** 主键ID(编辑时需要) */
      id?: string;
      /** 预警名称 */
      alertName: string;
      /** 预警类型 */
      alertType: 'TOTAL_ASSET' | 'ASSET_CHANGE' | 'POSITION_RATIO' | 'PROFIT_LOSS';
      /** 条件 */
      condition: string;
      /** 阈值 */
      threshold: number;
      /** 币种(持仓比例预警时使用) */
      currency?: string;
      /** 通知方式 */
      notifyTypes: string[];
      /** 状态 */
      status: '0' | '1';
      /** 备注 */
      remark?: string;
    }

    /** 资产信息 */
    interface AssetInfo {
      /** 总资产价值(USDT) */
      totalValue: string;
      /** 24h变化率 */
      changeRate: number;
      /** 可用余额(USDT) */
      availableBalance: string;
      /** 冻结余额(USDT) */
      frozenBalance: string;
      /** 总盈亏(USDT) */
      totalProfitLoss: string;
      /** 今日盈亏(USDT) */
      todayProfitLoss: string;
    }

    /** 资产分布 */
    interface AssetDistribution {
      /** 币种 */
      currency: string;
      /** 数量 */
      amount: string;
      /** 价值(USDT) */
      value: string;
      /** 占比(%) */
      percentage: number;
      /** 24h变化率 */
      changeRate: number;
    }
  }
}
