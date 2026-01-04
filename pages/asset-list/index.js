// pages/asset-list/index.js
const { assetApi } = require("../../utils/api");

Page({
  data: {
    assets: [],
    currentFilter: "all",
    showModal: false,
    selectedAsset: null,
    // 表单弹窗
    showForm: false,
    editingAssetId: null,
    // 触摸相关
    startX: 0,
    startY: 0,
    isMoving: false, // 是否正在水平滑动
    isVertical: false, // 是否为垂直滚动
  },

  onShow() {
    // 设置自定义TabBar选中状态
    if (typeof this.getTabBar === "function" && this.getTabBar()) {
      this.getTabBar().setData({ selected: 1 });
    }

    const app = getApp();
    if (app.globalData.filterStatus) {
      this.setData({ currentFilter: app.globalData.filterStatus });
      app.globalData.filterStatus = null;
    }

    this.loadAssets();
  },

  onPullDownRefresh() {
    this.loadAssets().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  async loadAssets() {
    const filter =
      this.data.currentFilter === "all" ? undefined : this.data.currentFilter;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const list = await assetApi.getList(filter);
    const assets = list.map((item) => {
      let usageProgress, usedDays, overDays, dailyCost;

      // 计算使用进度（仅对使用中且有预计使用时长的资产）
      if (item.status === "active" && item.expectedDays && item.purchaseDate) {
        const purchaseDate = new Date(item.purchaseDate);
        purchaseDate.setHours(0, 0, 0, 0);
        usedDays = Math.floor((today - purchaseDate) / (1000 * 60 * 60 * 24));
        usageProgress = Math.round((usedDays / item.expectedDays) * 100);
        if (usageProgress > 100) {
          overDays = usedDays - item.expectedDays;
        }
      }

      // 计算每日成本（购入价/已使用天数）
      if (item.purchaseDate) {
        const purchaseDate = new Date(item.purchaseDate);
        purchaseDate.setHours(0, 0, 0, 0);
        const itemUsedDays = Math.floor(
          (today - purchaseDate) / (1000 * 60 * 60 * 24)
        );
        if (itemUsedDays > 0) {
          dailyCost = (Number(item.purchasePrice) / itemUsedDays).toFixed(2);
        }
      }

      return {
        ...item,
        translateX: 0,
        transition: false,
        usageProgress,
        usedDays,
        overDays,
        dailyCost,
      };
    });
    this.setData({ assets });
  },

  onFilterChange(e) {
    const status = e.currentTarget.dataset.status;
    this.setData({ currentFilter: status }, () => {
      this.loadAssets();
    });
  },

  // 点击容器空白处收回滑动
  onContainerTap(e) {
    // 如果弹窗打开，不处理
    if (this.data.showForm || this.data.showModal) {
      return;
    }
    // 检查是否点击在 swipe-content 或 swipe-actions 上
    // 如果不是，则收回所有滑动项
    const hasOpenItem = this.data.assets.some((item) => item.translateX < 0);
    if (hasOpenItem) {
      this.resetAllSwipe();
    }
  },

  // --- 触摸事件处理 (左滑) ---
  onTouchStart(e) {
    if (e.touches.length === 1) {
      const index = e.currentTarget.dataset.index;

      // 互斥逻辑：重置其他已打开的项
      const assets = this.data.assets.map((item, idx) => {
        if (idx !== index && item.translateX < 0) {
          return { ...item, translateX: 0, transition: true };
        }
        return item;
      });

      // 如果有变化才 setData，避免不必要的渲染
      const hasChange = assets.some(
        (item, idx) => item.translateX !== this.data.assets[idx].translateX
      );
      if (hasChange) {
        this.setData({ assets });
      }

      this.setData({
        startX: e.touches[0].clientX,
        startY: e.touches[0].clientY,
      });
    }
  },

  onTouchMove(e) {
    if (e.touches.length === 1) {
      const index = e.currentTarget.dataset.index;
      const moveX = e.touches[0].clientX;
      const moveY = e.touches[0].clientY;
      const disX = this.data.startX - moveX;
      const disY = this.data.startY - moveY;

      // 判断是否为水平滑动
      if (!this.data.isMoving) {
        // 首次判断方向：如果垂直位移大于水平位移，认为是竖直滚动
        if (Math.abs(disY) > Math.abs(disX)) {
          // 垂直滚动，标记为竖滑，后续不再处理
          this.setData({ isMoving: false, isVertical: true });
          return;
        }
        // 水平滑动，设置标记
        this.setData({ isMoving: true, isVertical: false });
      }

      // 如果是垂直滚动，不处理
      if (this.data.isVertical) {
        return;
      }

      let translateX = 0;
      // 按钮宽度总和为 160px
      const btnWidth = 160;

      if (disX > 0) {
        // 向左滑
        translateX = -disX;
        if (translateX < -btnWidth) translateX = -btnWidth;
      } else {
        // 向右滑
        translateX = 0;
      }

      const key = `assets[${index}].translateX`;
      const transitionKey = `assets[${index}].transition`;

      this.setData({
        [key]: translateX,
        [transitionKey]: false,
      });
    }
  },

  onTouchEnd(e) {
    const index = e.currentTarget.dataset.index;
    const item = this.data.assets[index];
    const btnWidth = 160; // 对应样式中的按钮宽度和
    let translateX = 0;

    if (item.translateX < -btnWidth / 2) {
      translateX = -btnWidth;
    } else {
      translateX = 0;
    }

    const key = `assets[${index}].translateX`;
    const transitionKey = `assets[${index}].transition`;

    this.setData({
      [key]: translateX,
      [transitionKey]: true,
      isMoving: false, // 重置滑动标记
      isVertical: false, // 重置垂直滚动标记
    });
  },

  // --- 详情弹窗逻辑 ---
  showDetail(e) {
    const index = e.currentTarget.dataset.index;
    const currentItem = this.data.assets[index];

    // 检查是否有任何项处于滑开状态
    const hasOpenItem = this.data.assets.some((item) => item.translateX < 0);

    if (hasOpenItem) {
      // 如果有滑开的项，收回所有并不弹详情
      this.resetAllSwipe();
      return;
    }

    // 没有滑开的项时，正常弹出详情
    const id = e.currentTarget.dataset.id;
    assetApi.getById(id).then((asset) => {
      this.setData({
        selectedAsset: asset,
        showModal: true,
      });
    });
  },

  closeModal() {
    this.setData({
      showModal: false,
      selectedAsset: null,
    });
  },

  // 阻止滑动穿透
  preventMove() {
    // 空函数，用于阻止事件冒泡
  },

  preventTap() {
    // 空函数，用于阻止点击穿透
  },

  // --- 表单弹窗逻辑 ---
  showFormModal(id = null) {
    console.log("showFormModal called, id:", id, "type:", typeof id);
    this.setData(
      {
        showForm: true,
        editingAssetId: id,
      },
      () => {
        console.log(
          "After setData - showForm:",
          this.data.showForm,
          "editingAssetId:",
          this.data.editingAssetId
        );
      }
    );
  },

  closeFormModal() {
    this.setData({
      showForm: false,
      editingAssetId: null,
    });
  },

  onFormSuccess() {
    this.loadAssets();
  },

  // 重置所有滑动项
  resetAllSwipe() {
    const assets = this.data.assets.map((item) => {
      if (item.translateX < 0) {
        return { ...item, translateX: 0, transition: true };
      }
      return item;
    });
    this.setData({ assets });
  },

  // --- 操作逻辑 ---
  onEdit(e) {
    const id = e.currentTarget.dataset.id;
    console.log("onEdit called, id:", id);
    // 直接打开弹窗，不收回
    this.showFormModal(id);
  },

  async onDelete(e) {
    const id = e.currentTarget.dataset.id;
    // 直接弹出确认框，不收回
    wx.showModal({
      title: "确认删除",
      content: "删除后无法恢复，确定吗？",
      confirmColor: "#ff4d4f",
      success: async (res) => {
        if (res.confirm) {
          try {
            wx.showLoading({ title: "删除中..." });
            await assetApi.delete(id);
            wx.hideLoading();
            wx.showToast({ title: "删除成功" });
            this.loadAssets();
          } catch (err) {
            wx.hideLoading();
            wx.showToast({ title: "操作失败", icon: "none" });
          }
        }
      },
    });
  },

  onAddAsset() {
    this.showFormModal();
  },
});
