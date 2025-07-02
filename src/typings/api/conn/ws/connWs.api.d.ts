/**
 * namespace System
 *
 * backend api module: "System"
 */
declare namespace Api {
  namespace Conn {
    /** ws channel */
    type WsChannel = Common.CommonRecord<{
      /**  */
      rowId: CommonType.IdType;
      /**  */
      exchangeCode: string;
      /** 类型：私有、公共、业务 */
      channelType: string;
      /**  */
      channelName: string;
      /**  */
      statusFlag: string;
      /**  */
      remark: string;
    }>;

    /** ws channel search params */
    type WsChannelSearchParams = CommonType.RecordNullable<
      Pick<Api.Conn.WsChannel, 'exchangeCode' | 'channelType' | 'channelName' | 'statusFlag' | 'remark'> &
        Api.Common.CommonSearchParams
    >;

    /** ws channel operate params */
    type WsChannelOperateParams = CommonType.RecordNullable<
      Pick<Api.Conn.WsChannel, 'rowId' | 'exchangeCode' | 'channelType' | 'channelName' | 'statusFlag' | 'remark'>
    >;

    /** ws channel list */
    type WsChannelList = Api.Common.PaginatingQueryRecord<WsChannel>;
  }
}
