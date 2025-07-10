/**
 * namespace System
 *
 * backend api module: "System"
 */
declare namespace Api {
  namespace Conn {
    /** 订阅渠道 */
    type SmWsChannel = Common.CommonRecord<{
      /**  */
      rowId: CommonType.IdType;
      /**  */
      exchangeCode: string;
      /** 类型：私有、公共、业务 */
      wsType: string;
      /** 订阅名称 */
      channelName: string;
      /**  */
      statusFlag: string;
      /**  */
      modifyFlag: string;
      /**  */
      mockFlag: string;
      /**  */
      remark: string;
    }>;

    type SmWsChannelSearchParams = CommonType.RecordNullable<
      Pick<Api.Conn.SmWsChannel, 'exchangeCode' | 'wsType' | 'channelName' | 'statusFlag' | 'remark'> &
        Api.Common.CommonSearchParams
    >;

    type SmWsChannelOperateParams = CommonType.RecordNullable<
      Pick<Api.Conn.SmWsChannel, 'rowId' | 'exchangeCode' | 'wsType' | 'channelName' | 'statusFlag' | 'remark'>
    >;

    type SmWsChannelList = Api.Common.PaginatingQueryRecord<SmWsChannel>;
  }
}
