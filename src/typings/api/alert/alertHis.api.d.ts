
/**
 * namespace System
 *
 * backend api module: "System"
 */
declare namespace Api {
    namespace AlertHis {
        /** alert his */
        type AlertHis = Common.CommonRecord<{
            /** 历史记录ID */
            id: CommonType.IdType;
            /** 预警ID */
            alertId: CommonType.IdType;
            /** 用户ID */
            userId: CommonType.IdType;
            /** 触发时间 */
            triggerTime: string;
            /** 触发时的数值 */
            triggerValue: number;
            /** 通知状态(JSON格式，如：{"SYSTEM":"SUCCESS","EMAIL":"FAILED"}) */
            notifyStatus: string;
            /** 备注 */
            remark: string;
        }>;

        /** alert his search params */
        type AlertHisSearchParams = CommonType.RecordNullable<
            Pick<
                Api.AlertHis.AlertHis,
                | 'alertId'
                | 'userId'
                | 'triggerTime'
                | 'triggerValue'
                | 'notifyStatus'
            > &
            Api.Common.CommonSearchParams
        >;

        /** alert his operate params */
        type AlertHisOperateParams = CommonType.RecordNullable<
            Pick<
                Api.AlertHis.AlertHis,
                | 'id'
                | 'alertId'
                | 'userId'
                | 'triggerTime'
                | 'triggerValue'
                | 'notifyStatus'
                | 'remark'
            >
        >;

        /** alert his list */
        type AlertHisList = Api.Common.PaginatingQueryRecord<AlertHis>;
    }
}
