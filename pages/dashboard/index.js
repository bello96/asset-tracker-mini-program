// pages/dashboard/index.js
const { assetApi } = require("../../utils/api");

Page({
  data: {
    stats: {
      totalValue: 0,
      totalCost: 0,
      totalProfit: 0,
      activeCount: 0,
      soldCount: 0,
      retiredCount: 0,
    },
    recentAssets: [],
    showForm: false,
  },

  onShow() {
    // 设置自定义tabBar选中状态
    if (typeof this.getTabBar === "function" && this.getTabBar()) {
      this.getTabBar().setData({ selected: 0 });
    }
    this.loadStats();
    this.loadRecentAssets();
  },

  async loadStats() {
    const stats = await assetApi.getStats();
    // 格式化每日成本显示
    stats.dailyCostDisplay = stats.dailyCost
      ? stats.dailyCost.toFixed(2)
      : "0.00";
    this.setData({ stats });
  },

  async loadRecentAssets() {
    // 获取最近添加的5条记录，按创建时间倒序
    const allAssets = await assetApi.getList();
    const sorted = allAssets.sort((a, b) => {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return timeB - timeA;
    });
    const recentAssets = sorted.slice(0, 5);
    this.setData({ recentAssets });
  },

  navigateToAssets(e) {
    const status = e.currentTarget.dataset.status;
    wx.switchTab({
      url: `/pages/asset-list/index`,
      success: (res) => {
        getApp().globalData.filterStatus = status;
      },
    });
  },

  // 给tabBar调用
  showFormModal() {
    this.setData({ showForm: true });
  },

  closeFormModal() {
    this.setData({ showForm: false });
  },

  onFormSuccess() {
    this.loadStats();
    this.loadRecentAssets();
  },

  onAssetTap(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/asset-detail/index?id=${id}`,
    });
  },

  formatDate(dateStr) {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}月${day}日`;
  },
});
