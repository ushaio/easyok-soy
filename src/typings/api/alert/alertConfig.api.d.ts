/**
 * namespace System
 *
 * backend api module: "System"
 */
declare namespace Api {
  namespace Alert {
    /** alert */
    type Alert = Common.CommonRecord<{
      /** 预警ID */
      id: CommonType.IdType;
      /** 用户ID */
      userId: CommonType.IdType;
      /** 预警名称 */
      alertName: string;
      /** 币种/交易对 */
      instId: CommonType.IdType;
      /** 预警类型(PRICE:价格预警,CHANGE:涨跌幅预警,VOLUME:成交量预警,POSITION:持仓预警) */
      alertType: string;
      /** 条件(GTE:大于等于,LTE:小于等于,BREAK_ABOVE:突破,BREAK_BELOW:跌破,RISE_ABOVE:上涨超过,FALL_BELOW:下跌超过,INCREASE_ABOVE:增加超过,DECREASE_BELOW:减少超过) */
      condition: string;
      /** 阈值 */
      threshold: number;
      /** 通知方式(SYSTEM:系统通知,EMAIL:邮件,SMS:短信) */
      notifyTypes: string;
      /** 交易所ID，关联user_exchange_api表的id */
      exchangeId: CommonType.IdType;
      /** 触发次数 */
      triggerCount: number;
      /** 最后触发时间 */
      lastTriggerTime: string;
      /** 状态（0：停用，1：启用） */
      status: string;
      /** 备注 */
      remark: string;
      /** 删除标志（0：存在，1：删除） */
      delFlag: string;
    }>;

    /** alert search params */
    type AlertSearchParams = CommonType.RecordNullable<
      Pick<
        Api.System.Alert,
        | 'userId'
        | 'alertName'
        | 'instId'
        | 'alertType'
        | 'condition'
        | 'threshold'
        | 'notifyTypes'
        | 'exchangeId'
        | 'triggerCount'
        | 'lastTriggerTime'
        | 'status'
      > &
        Api.Common.CommonSearchParams
    >;

    /** alert operate params */
    type AlertOperateParams = CommonType.RecordNullable<
      Pick<
        Api.System.Alert,
        | 'id'
        | 'userId'
        | 'alertName'
        | 'instId'
        | 'alertType'
        | 'condition'
        | 'threshold'
        | 'notifyTypes'
        | 'exchangeId'
        | 'triggerCount'
        | 'lastTriggerTime'
        | 'status'
        | 'remark'
      >
    >;

    /** alert list */
    type AlertList = Api.Common.PaginatingQueryRecord<Alert>;

    /** 加密货币价格信息 */
    type CryptoPriceInfo = {
      /** 币种/交易对 */
      instId: string;
      /** 当前价格 */
      price: string;
      /** 24小时涨跌幅 */
      changeRate: number;
      /** 24小时成交量 */
      volume: string;
      /** 24小时最高价 */
      high24h: string;
      /** 24小时最低价 */
      low24h: string;
      /** 更新时间 */
      updateTime: string;
    };

    /** 预警历史记录 */
    type AlertHistoryRecord = {
      /** 历史记录ID */
      id: string;
      /** 预警ID */
      alertId: string;
      /** 预警名称 */
      alertName: string;
      /** 币种/交易对 */
      instId: string;
      /** 预警类型 */
      alertType: string;
      /** 触发值 */
      triggerValue: string;
      /** 触发时间 */
      triggerTime: string;
      /** 状态 */
      status: string;
      /** 消息内容 */
      message: string;
    };

    /** 测试发送预警通知参数 */
    type TestSendParams = {
      /** 通知渠道(EMAIL:邮箱,WECHAT:微信,FEISHU:飞书) */
      channel: 'EMAIL' | 'WECHAT' | 'FEISHU';
      /** 测试消息内容 */
      message?: string;
    };
  }
}
