# 数字充值 API 接口服务系统

## 技术栈
- 前端：React + Vite + Ant Design
- 后端：Spring Boot 3 + Spring Security + JPA
- 数据库：MySQL 8

## 启动指南
1. 确保 Docker Desktop 已启动。
2. 在项目根目录执行：`docker compose up --build`
3. 等待前后端和数据库容器启动完成。

## 服务地址
- 前端：`http://localhost:3000`
- 后端健康检查：`http://localhost:8080/api/health`
- 数据库：`localhost:3306`

## 测试账号
- 管理员：`admin / 123456`
- 普通用户：`user / 123456`

## 功能说明
- 用户注册、登录
- 充值项目列表展示
- 创建充值订单
- 查询订单
- 支付回调处理
- 查询余额
- 订单删除确认弹窗使用 Ant Design 组件实现
- 主要接口：
  - `POST /api/register`
  - `POST /api/login`
  - `POST /api/create-order`
  - `GET /api/query-order`
  - `POST /api/callback`
  - `GET /api/balance`
