# 项目代码结构
- 前后端分离项目，前端：D:\work\easyok\easyok-soy；后端：D:\work\easyok\easyok-server
- 前端基于soybean-admin开发的ruoyi-vue-plus前端客户端，使用naive ui框架
- 后端基于ruoyi-vue-plus开发的springboot项目，其业务代码存放在ruoyi-easyok模块：D:\work\easyok\easyok-server\ruoyi-modules\ruoyi-easyok

# 前端代码生成
- 前端组件使用NAIVE框架，没有特别说明的情况下不要给card、button等组件指定固定颜色

# K线组件相关规则及API参考文档，仅在改项目中开发K线组件的时候使用
- KLineChart组件源代码：D:\work\easyok\easyok-soy\docs\KLineChart
- 图表API：D:\work\easyok\easyok-soy\docs\KLineChart\docs\api\chart
- 实例API：D:\work\easyok\easyok-soy\docs\KLineChart\docs\api\instance
- 组件源代码：D:\work\easyok\easyok-soy\docs\KLineChart\src

# 文档生成、SQL文件生成规则
- 路径：D:\work\easyok\easyok-soy\docs

# SQL生成规则
- 数据库环境：MYSQL 8.0
- 数据表创建需要添加drop table
- 数据表基本列：
  1. row_id bigint
  2. del_flag int 默认0
