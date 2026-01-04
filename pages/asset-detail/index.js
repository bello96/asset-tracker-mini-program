// pages/asset-detail/index.js
const { assetApi } = require("../../utils/api");

Page({
  data: {
    id: null,
    asset: null,
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ id: parseInt(options.id) });
    }
  },

  onShow() {
    this.loadAsset();
  },

  loadAsset() {
    if (this.data.id) {
      const asset = assetApi.getById(this.data.id);
      this.setData({ asset });
    }
  },

  onEdit() {
    wx.navigateTo({
      url: `/pages/asset-form/index?id=${this.data.id}`,
    });
  },

  onSell() {
    wx.showModal({
      title: "卖出资产",
      content: "请输入卖出价格",
      editable: true,
      placeholderText: "0.00",
      success: (res) => {
        if (res.confirm && res.content) {
          const price = parseFloat(res.content);
          if (isNaN(price)) {
            wx.showToast({ title: "价格格式错误", icon: "none" });
            return;
          }

          try {
            assetApi.sell(
              this.data.id,
              price,
              new Date().toISOString().split("T")[0]
            );
            wx.showToast({ title: "操作成功" });
            this.loadAsset();
          } catch (err) {
            wx.showToast({ title: "操作失败", icon: "none" });
          }
        }
      },
    });
  },

  onRetire() {
    wx.showModal({
      title: "确认报废",
      content: "确定要报废该资产吗？",
      success: (res) => {
        if (res.confirm) {
          try {
            assetApi.retire(this.data.id);
            wx.showToast({ title: "操作成功" });
            this.loadAsset();
          } catch (err) {
            wx.showToast({ title: "操作失败", icon: "none" });
          }
        }
      },
    });
  },

  onDelete() {
    wx.showModal({
      title: "确认删除",
      content: "删除后无法恢复，确定吗？",
      confirmColor: "#ff4d4f",
      success: (res) => {
        if (res.confirm) {
          try {
            assetApi.delete(this.data.id);
            wx.showToast({ title: "删除成功" });
            setTimeout(() => {
              wx.navigateBack();
            }, 1500);
          } catch (err) {
            wx.showToast({ title: "操作失败", icon: "none" });
          }
        }
      },
    });
  },
});
