# 有数 (Asset Tracker) 小程序版

这是一个基于微信小程序开发的个人资产管理应用，复刻了 React 版本的核心功能。

## 功能特性

- **仪表盘**: 查看总资产净值、总投入、盈亏情况及资产状态概览。
- **资产列表**: 查看所有资产，支持按状态（使用中、已卖出、已报废）筛选。
- **资产管理**:
  - 新增/编辑资产（名称、价格、日期、标签、备注）
  - 卖出资产（记录卖出价格和日期，自动计算盈亏）
  - 报废资产
  - 删除资产
- **数据存储**: 使用本地存储 (`wx.setStorageSync`)，数据持久化在手机端。

## 项目结构

```
asset-tracker-mini-program/
├── app.json            # 全局配置
├── app.ts              # 全局逻辑
├── app.wxss            # 全局样式
├── project.config.json # 项目配置
├── pages/              # 页面目录
│   ├── dashboard/      # 仪表盘
│   ├── asset-list/     # 资产列表
│   ├── asset-detail/   # 资产详情
│   └── asset-form/     # 新增/编辑表单
└── utils/
    └── api.ts          # 数据服务层 (模拟 API)
```

## 快速开始

1. 使用 **微信开发者工具** 打开此目录。
2. AppID 默认为 `touristappid` (游客模式)，你可以修改 `project.config.json` 填入你自己的 AppID。
3. 编译运行即可。

## 缺失资源

项目引用了以下图标资源，请在 `assets/` 目录下添加相应的 PNG 图片（建议 81x81 像素）：

- `assets/dashboard.png` (仪表盘未选中)
- `assets/dashboard-active.png` (仪表盘选中)
- `assets/list.png` (列表未选中)
- `assets/list-active.png` (列表选中)
- `assets/empty.png` (空状态插图)

## 开发说明

- 数据逻辑封装在 `utils/api.ts` 中，目前使用本地存储模拟后端接口。
- 如需接入真实后端，请修改 `utils/api.ts` 中的实现，将 `wx.getStorageSync` 替换为 `wx.request`。
