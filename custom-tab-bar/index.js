// custom-tab-bar/index.js
Component({
  data: {
    selected: 0,
  },

  methods: {
    switchTab(e) {
      const data = e.currentTarget.dataset;
      const url = data.path;
      wx.switchTab({ url });
    },

    onAddAsset() {
      // 获取当前页面栈
      const pages = getCurrentPages();
      const currentPage = pages[pages.length - 1];

      // 调用当前页面的 showFormModal 方法
      if (currentPage && currentPage.showFormModal) {
        currentPage.showFormModal();
      } else if (currentPage && currentPage.onAddAsset) {
        currentPage.onAddAsset();
      }
    },
  },
});
