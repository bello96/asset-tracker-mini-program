// utils/api.js

// 云数据库集合名称
const COLLECTION_NAME = "assets";

// 获取数据库引用
const getDB = () => {
  return wx.cloud.database();
};

// 获取当前用户的 openid
let cachedOpenId = null;
const getOpenId = async () => {
  if (cachedOpenId) return cachedOpenId;

  try {
    const res = await wx.cloud.callFunction({
      name: "getOpenId",
    });
    cachedOpenId = res.result.openid;
    return cachedOpenId;
  } catch (e) {
    console.error("获取 openid 失败", e);
    // 如果云函数不存在，尝试使用本地登录
    try {
      const loginRes = await wx.cloud.callFunction({
        name: "login",
      });
      cachedOpenId = loginRes.result.openid;
      return cachedOpenId;
    } catch (e2) {
      console.error("登录失败", e2);
      return null;
    }
  }
};

const assetApi = {
  // 获取资产列表（只获取当前用户的数据）
  getList: async (status) => {
    const db = getDB();
    const _ = db.command;

    // 构建查询条件
    let whereCondition = {};
    if (status) {
      whereCondition.status = status;
    }

    try {
      // 云数据库在设置了"仅创建者可读写"权限后，会自动过滤只返回当前用户的数据
      const res = await db
        .collection(COLLECTION_NAME)
        .where(whereCondition)
        .orderBy("updatedAt", "desc")
        .limit(100)
        .get();

      return res.data.map((item) => ({
        ...item,
        id: item._id,
      }));
    } catch (e) {
      console.error("获取资产列表失败", e);
      return [];
    }
  },

  // 根据ID获取资产
  getById: async (id) => {
    const db = getDB();
    try {
      const res = await db.collection(COLLECTION_NAME).doc(id).get();
      return res.data ? { ...res.data, id: res.data._id } : null;
    } catch (e) {
      console.error("获取资产详情失败", e);
      return null;
    }
  },

  // 创建资产
  create: async (data) => {
    const db = getDB();
    const now = new Date().toISOString();

    const newAsset = {
      ...data,
      status: data.status || "active",
      createdAt: now,
      updatedAt: now,
      // _openid 字段会由云数据库自动添加
    };

    try {
      const res = await db.collection(COLLECTION_NAME).add({ data: newAsset });
      return { ...newAsset, id: res._id, _id: res._id };
    } catch (e) {
      console.error("创建资产失败", e);
      throw e;
    }
  },

  // 更新资产
  update: async (data) => {
    const db = getDB();
    const { id, _id, _openid, ...updateData } = data; // 排除 _openid，不能修改
    const docId = id || _id;

    updateData.updatedAt = new Date().toISOString();

    try {
      await db
        .collection(COLLECTION_NAME)
        .doc(docId)
        .update({ data: updateData });
      return { ...updateData, id: docId };
    } catch (e) {
      console.error("更新资产失败", e);
      throw e;
    }
  },

  // 删除资产
  delete: async (id) => {
    const db = getDB();
    try {
      await db.collection(COLLECTION_NAME).doc(id).remove();
    } catch (e) {
      console.error("删除资产失败", e);
      throw e;
    }
  },

  // 卖出资产
  sell: async (id, soldPrice, soldDate) => {
    return assetApi.update({
      id,
      status: "sold",
      soldPrice,
      soldDate,
    });
  },

  // 报废资产
  retire: async (id) => {
    return assetApi.update({
      id,
      status: "retired",
      retiredDate: new Date().toISOString().split("T")[0],
    });
  },

  // 获取统计数据（只统计当前用户的数据）
  getStats: async () => {
    const db = getDB();

    try {
      // 云数据库在设置了正确权限后，会自动过滤只返回当前用户的数据
      const res = await db.collection(COLLECTION_NAME).limit(1000).get();
      const assets = res.data;

      const activeAssets = assets.filter((a) => a.status === "active");
      const soldAssets = assets.filter((a) => a.status === "sold");

      return {
        totalValue: activeAssets.reduce(
          (sum, a) => sum + (Number(a.purchasePrice) || 0),
          0
        ),
        totalCost: assets.reduce(
          (sum, a) => sum + (Number(a.purchasePrice) || 0),
          0
        ),
        totalProfit: soldAssets.reduce(
          (sum, a) =>
            sum + ((Number(a.soldPrice) || 0) - (Number(a.purchasePrice) || 0)),
          0
        ),
        activeCount: activeAssets.length,
        soldCount: soldAssets.length,
        retiredCount: assets.filter((a) => a.status === "retired").length,
        // 每日成本：所有使用中资产的每日成本之和（购入价/已使用天数）
        dailyCost: activeAssets.reduce((sum, a) => {
          if (a.purchaseDate) {
            const purchaseDate = new Date(a.purchaseDate);
            const today = new Date();
            purchaseDate.setHours(0, 0, 0, 0);
            today.setHours(0, 0, 0, 0);
            const usedDays = Math.floor(
              (today - purchaseDate) / (1000 * 60 * 60 * 24)
            );
            if (usedDays > 0) {
              return sum + (Number(a.purchasePrice) || 0) / usedDays;
            }
          }
          return sum;
        }, 0),
      };
    } catch (e) {
      console.error("获取统计数据失败", e);
      return {
        totalValue: 0,
        totalCost: 0,
        totalProfit: 0,
        activeCount: 0,
        soldCount: 0,
        retiredCount: 0,
        dailyCost: 0,
      };
    }
  },
};

module.exports = {
  assetApi,
};
