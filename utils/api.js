// utils/api.js

// 云数据库集合名称
const COLLECTION_NAME = "assets";

// 获取数据库引用
const getDB = () => {
  return wx.cloud.database();
};

const assetApi = {
  // 获取资产列表
  getList: async (status) => {
    const db = getDB();
    const collection = db.collection(COLLECTION_NAME);

    let query = collection;
    if (status) {
      query = query.where({ status });
    }

    try {
      const res = await query.orderBy("updatedAt", "desc").get();
      return res.data.map((item) => ({
        ...item,
        id: item._id, // 将云数据库的 _id 映射为 id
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
    const { id, _id, ...updateData } = data;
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

  // 获取统计数据
  getStats: async () => {
    const db = getDB();
    const _ = db.command;

    try {
      // 获取所有资产
      const res = await db.collection(COLLECTION_NAME).get();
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
      };
    }
  },
};

module.exports = {
  assetApi,
};
