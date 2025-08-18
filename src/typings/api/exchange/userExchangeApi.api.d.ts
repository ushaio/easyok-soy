/**
 * Namespace Api
 *
 * All backend api type
 */
declare namespace Api {
    /**
     * namespace User
     *
     * backend api module: "User"
     */
    namespace User {
        /** exchange api */
        type ExchangeApi = Common.CommonRecord<{
            /**  */
            id: CommonType.IdType;
            /**  */
            userId: CommonType.IdType;
            /** 平台编码 */
            exchangeCode: string;
            /** 平台名称 */
            exchangeName: string;
            /** api_key */
            apiKey: string;
            /** passphrase密码 */
            passphrase: string;
            /**  */
            secretKey: string;
            /** 项目ID */
            projectId: CommonType.IdType;
            /** 项目名称 */
            projectName: string;
            /** 状态 */
            status: string;
            /** 备注 */
            remark: string;
            /** 删除标志 */
            delFlag: number;
        }>;

        /** exchange api search params */
        type ExchangeApiSearchParams = CommonType.RecordNullable<
            Pick<
                Api.User.ExchangeApi,
                | 'userId'
                | 'exchangeCode'
                | 'exchangeName'
                | 'apiKey'
                | 'passphrase'
                | 'secretKey'
                | 'projectId'
                | 'projectName'
                | 'status'
            > &
            Api.Common.CommonSearchParams
        >;

        /** exchange api operate params */
        type ExchangeApiOperateParams = CommonType.RecordNullable<
            Pick<
                Api.User.ExchangeApi,
                | 'id'
                | 'userId'
                | 'exchangeCode'
                | 'exchangeName'
                | 'apiKey'
                | 'passphrase'
                | 'secretKey'
                | 'projectId'
                | 'projectName'
                | 'status'
                | 'remark'
            >
        >;

        /** exchange api list */
        type ExchangeApiList = Api.Common.PaginatingQueryRecord<ExchangeApi>;
    }
}