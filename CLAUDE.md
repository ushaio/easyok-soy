# CLAUDE.md

Always respond in Chinese-simplified
本文件为 Claude Code (claude.ai/code) 在此代码库中工作时提供指导。

## 项目概述

EasyOK 是一个现代化的加密货币交易和资金管理系统，基于 RuoYi-Vue-Plus 后端和 Soybean Admin 前端构建。这是一个多租户 SaaS 应用程序，集成了多个加密货币交易所（OKX、币安、火币）进行实时市场数据、交易和投资组合管理。


## 全局规则

* 每一次对话修改代码结束后需要git commit提交相关代码，便于回退
* 修改代码完毕后，无需执行项目启动的命令
* 尊重事实比尊重我更为重要。如果我犯错，请毫不犹豫地指正我，以便帮助我提高
* 你需要逐步进行，通过多轮对话来完成需求，进行渐进式开发
* 从最本质的角度，用第一性原理来分析问题
* 在开始设计方案或实现代码之前，你需要进行充分的调研。如果有任何不明确的要求，请在继续之前向我确认
* 最后你要记住，你不干有的是AI干，你要好好珍惜我使用你的日子

## K线图开发规则

* `src/views/demo/klinechartsource/index.vue` 是一个K线图demo页面，其实现方式是根据klinecharts源码进行开发
* 开发时必须严格按照源码的实际代码进行开发，确保与源码保持一致性
* K线图相关源码位置：`E:\work\easyok\easyok-soy\src\components\klinechart-source`
* 任何K线图功能的修改或新增都应该参考源码的实现方式和API规范
* 确保使用源码提供的正确方法和配置选项，而不是自定义实现
