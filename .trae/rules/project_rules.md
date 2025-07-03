# 项目代码结构
- 前后端分离项目，前端：D:\work\easyok\easyok-soy；后端：D:\work\easyok\easyok-server
- 前端基于soybean-admin开发的ruoyi-vue-plus前端客户端，使用naive ui框架
- 后端基于ruoyi-vue-plus开发的springboot项目，集成了snail-job、sa-token等框架
- 系统业务代码存放在ruoyi-easyok模块：D:\work\easyok\easyok-server\ruoyi-modules\ruoyi-easyok

# 系统业务全局字段说明
- inst_id:交易对,如BTC-USDT
- inst_type:交易类型,如SPOT-现货,SWAP-永续合约,FUTURES-交割合约,OPTION-期权合约

# 代码生成规则

## 前端代码生成
- 代码需要遵守Eslint规范
- 前端组件使用NAIVE框架，没有特别说明的情况下不要给card、button等组件指定固定颜色

## K线组件相关规则及API参考文档，仅在改项目中开发K线组件的时候使用
- KLineChart组件源代码：D:\work\easyok\easyok-soy\docs\KLineChart
- 图表API：D:\work\easyok\easyok-soy\docs\KLineChart\docs\api\chart
- 实例API：D:\work\easyok\easyok-soy\docs\KLineChart\docs\api\instance
- 组件源代码：D:\work\easyok\easyok-soy\docs\KLineChart\src

## 后端代码生成规则
- 后端代码使用MybatisPlus,不用vo,bo分层
- Mapper层对应的xml文件中需要根据mysql生成基础select,用于快捷

# 功能设计文档、SQL文件路径
- 路径：D:\work\easyok\easyok-doc\1.功能设计

# 功能设计文档生成规则
1. 功能概述
2. 功能逻辑
3. 接口设计
4. 数据库设计
5. SQL语句
6. 其他

# SQL生成规则
- 数据库环境：MYSQL 8.0
- 数据表创建需要添加drop table
- 数据表基本列：
  - row_id bigint primary key
  ...(业务相关字段)...
  - created_by BIGINT
  - created_time DATETIME
  - updated_by BIGINT
  - updated_time DATETIME
  - del_flag int 默认0

# 其他补充
后端:
- 可以通过LoginHelper.getUserId获取当前用户ID

