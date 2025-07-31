/**
 * namespace System
 *
 * backend api module: "System"
 */
declare namespace Api {
  namespace Conn {
    type SmWs = Common.CommonRecord<{
      rowId: CommonType.IdType;
      exchangeCode: string;
      /** 频道类型：私有、公共、业务 */
      wsType: string;
      /** 订阅地址 */
      wsUrl: string;
      /** 状态 */
      statusFlag: string;
      /** 是否可修改 */
      modifyFlag: string;
      /** 是否模拟盘 */
      mockFlag: string;
      /** 备注 */
      remark: string;
    }>;

    type SmWsSearchParams = CommonType.RecordNullable<
      Pick<Api.Conn.SmWs, 'exchangeCode' | 'wsType' | 'wsUrl' | 'statusFlag' | 'modifyFlag' | 'mockFlag' | 'remark'> &
        Api.Common.CommonSearchParams
    >;

    type SmWsOperateParams = CommonType.RecordNullable<
      Pick<
        Api.Conn.SmWs,
        'rowId' | 'exchangeCode' | 'wsType' | 'wsUrl' | 'statusFlag' | 'modifyFlag' | 'mockFlag' | 'remark'
      >
    >;

    type SmWsList = Api.Common.PaginatingQueryRecord<SmWs>; // 订阅渠道列表
  }
}
