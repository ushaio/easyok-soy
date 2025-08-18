/**
 * Namespace Api
 *
 * All backend api type
 */
declare namespace Api {
  /**
   * namespace Conn
   *
   * backend api module: "Conn"
   */
  namespace Conn {
    /** 用户交易所API配置 */
    type UserExchangeApi = Common.CommonRecord<{
      /** 主键ID */
      id: CommonType.IdType;
      /** 用户ID */
      userId: CommonType.IdType;
      /** 交易所编码(okx,binance,huobi等) */
      exchangeCode: string;
      /** API密钥 */
      apiKey: string;
      /** 私钥 */
      secretKey: string;
      /** Passphrase(部分交易所需要) */
      passphrase?: string;
      /** 项目ID */
      projectId?: string;
      /** 项目名称 */
      projectName?: string;
      /** 状态（0：禁用，1：启用） */
      status: string;
      /** 备注 */
      remark?: string;
      /** 删除标志（0：存在，非0：删除） */
      delFlag: number;
    }>;

    /** 用户交易所API配置搜索参数 */
    type UserExchangeApiSearchParams = CommonType.RecordNullable<
      Pick<
        Api.Conn.UserExchangeApi,
        | 'userId'
        | 'exchangeCode'
        | 'apiKey'
        | 'projectId'
        | 'projectName'
        | 'status'
      > &
      Api.Common.CommonSearchParams
    >;

    /** 用户交易所API配置操作参数 */
    type UserExchangeApiOperateParams = CommonType.RecordNullable<
      Pick<
        Api.Conn.UserExchangeApi,
        | 'id'
        | 'userId'
        | 'exchangeCode'
        | 'apiKey'
        | 'secretKey'
        | 'passphrase'
        | 'projectId'
        | 'projectName'
        | 'status'
        | 'remark'
      >
    >;

    /** 用户交易所API配置列表 */
    type UserExchangeApiList = Api.Common.PaginatingQueryRecord<UserExchangeApi>;

    /** 交易所选项 */
    type ExchangeOption = {
      label: string;
      value: string;
      icon?: string;
      color?: string;
    };

    /** API配置统计数据 */
    type UserApiStats = Record<string, string>;
  }
}