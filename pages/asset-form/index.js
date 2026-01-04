// pages/asset-form/index.js
const { assetApi } = require("../../utils/api");

Page({
  data: {
    id: null,
    formData: {
      name: "",
      purchasePrice: "",
      purchaseDate: new Date().toISOString().split("T")[0],
      tags: "",
      notes: "",
    },
  },

  onLoad(options) {
    if (options.id) {
      const id = parseInt(options.id);
      const asset = assetApi.getById(id);
      if (asset) {
        wx.setNavigationBarTitle({ title: "编辑资产" });
        this.setData({
          id,
          formData: {
            name: asset.name,
            purchasePrice: asset.purchasePrice.toString(),
            purchaseDate: asset.purchaseDate,
            tags: asset.tags ? asset.tags.join(" ") : "",
            notes: asset.notes || "",
          },
        });
      }
    }
  },

  onDateChange(e) {
    this.setData({
      "formData.purchaseDate": e.detail.value,
    });
  },

  onSubmit(e) {
    const values = e.detail.value;

    if (!values.name) {
      wx.showToast({ title: "请输入名称", icon: "none" });
      return;
    }
    if (!values.purchasePrice) {
      wx.showToast({ title: "请输入价格", icon: "none" });
      return;
    }

    const tags = values.tags
      ? values.tags.split(" ").filter((t) => t.trim())
      : [];

    const data = {
      name: values.name,
      purchasePrice: parseFloat(values.purchasePrice),
      purchaseDate: this.data.formData.purchaseDate,
      tags,
      notes: values.notes,
    };

    try {
      if (this.data.id) {
        const updateData = {
          ...data,
          id: this.data.id,
        };
        assetApi.update(updateData);
        wx.showToast({ title: "更新成功" });
      } else {
        assetApi.create(data);
        wx.showToast({ title: "创建成功" });
      }

      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    } catch (err) {
      wx.showToast({ title: "操作失败", icon: "none" });
    }
  },
});
