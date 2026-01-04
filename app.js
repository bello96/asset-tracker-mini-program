// app.js
App({
  globalData: {
    envId: "cloud1-8gxnwgnm30fb0a5d", // 替换为你的云开发环境ID
  },
  onLaunch() {
    // 初始化云开发
    if (!wx.cloud) {
      console.error("请使用 2.2.3 或以上的基础库以使用云能力");
    } else {
      wx.cloud.init({
        env: this.globalData.envId,
        traceUser: true,
      });
    }
  },
});
