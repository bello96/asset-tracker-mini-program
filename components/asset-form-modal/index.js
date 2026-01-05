// components/asset-form-modal/index.js
const { assetApi } = require("../../utils/api");

Component({
  properties: {
    show: {
      type: Boolean,
      value: false,
    },
    assetId: {
      type: null, // 允许任何类型
      value: null,
    },
  },

  observers: {
    "show, assetId": function (show, assetId) {
      console.log(
        "asset-form-modal observer - show:",
        show,
        "assetId:",
        assetId
      );
      if (show) {
        this.setData({ visible: true }, () => {
          setTimeout(() => {
            this.setData({ animateShow: true });
          }, 50);
        });
        if (assetId) {
          this.loadAsset(assetId);
        } else {
          this.resetForm();
        }
      } else {
        this.setData({ animateShow: false });
        // 延迟隐藏，等待动画结束
        setTimeout(() => {
          this.setData({ visible: false });
        }, 300);
      }
    },
  },

  data: {
    visible: false,
    animateShow: false,
    today: new Date().toISOString().split("T")[0],
    isEdit: false,
    formData: {
      name: "",
      purchasePrice: "",
      expectedDays: "",
      purchaseDate: "",
      status: "active",
      soldPrice: "",
      soldDate: "",
      retiredDate: "",
      tags: "",
      notes: "",
    },
    statusOptions: [
      { value: "active", label: "使用中" },
      { value: "sold", label: "已卖出" },
      { value: "retired", label: "已报废" },
    ],
    presetTags: ["数码", "家具", "家电", "服装", "化妆品"],
    selectedTags: [],
    customTag: "",
  },

  methods: {
    preventMove() {
      // 阻止滑动穿透
    },

    preventTap() {
      // 阻止点击穿透到页面
    },

    async loadAsset(id) {
      const asset = await assetApi.getById(id);
      if (asset) {
        this.setData({
          isEdit: true,
          formData: {
            name: asset.name,
            purchasePrice: asset.purchasePrice.toString(),
            expectedDays: asset.expectedDays
              ? asset.expectedDays.toString()
              : "",
            purchaseDate: asset.purchaseDate,
            status: asset.status || "active",
            soldPrice: asset.soldPrice ? asset.soldPrice.toString() : "",
            soldDate: asset.soldDate || "",
            retiredDate: asset.retiredDate || "",
            tags: asset.tags ? asset.tags.join(" ") : "",
            notes: asset.notes || "",
          },
          selectedTags: asset.tags || [],
          customTag: "",
        });
      }
    },

    resetForm() {
      this.setData({
        isEdit: false,
        formData: {
          name: "",
          purchasePrice: "",
          expectedDays: "",
          purchaseDate: new Date().toISOString().split("T")[0],
          status: "active",
          soldPrice: "",
          soldDate: "",
          retiredDate: "",
          tags: "",
          notes: "",
        },
        selectedTags: [],
        customTag: "",
      });
    },

    onDateChange(e) {
      const field = e.currentTarget.dataset.field || "purchaseDate";
      this.setData({
        [`formData.${field}`]: e.detail.value,
      });
    },

    onStatusChange(e) {
      const status = e.currentTarget.dataset.status;
      const today = new Date().toISOString().split("T")[0];
      const updates = {
        "formData.status": status,
      };

      // 切换到卖出时，默认填充今天的日期
      if (status === "sold" && !this.data.formData.soldDate) {
        updates["formData.soldDate"] = today;
      }
      // 切换到报废时，默认填充今天的日期
      if (status === "retired" && !this.data.formData.retiredDate) {
        updates["formData.retiredDate"] = today;
      }

      this.setData(updates);
    },

    onSoldPriceInput(e) {
      this.setData({
        "formData.soldPrice": e.detail.value,
      });
    },

    // 标签相关方法
    onToggleTag(e) {
      const tag = e.currentTarget.dataset.tag;
      const selectedTags = [...this.data.selectedTags];
      const index = selectedTags.indexOf(tag);
      if (index > -1) {
        selectedTags.splice(index, 1);
      } else {
        selectedTags.push(tag);
      }
      this.setData({ selectedTags });
    },

    onCustomTagInput(e) {
      this.setData({ customTag: e.detail.value.trim() });
    },

    onAddCustomTag() {
      const customTag = this.data.customTag.trim();
      if (!customTag) return;
      if (this.data.selectedTags.includes(customTag)) {
        wx.showToast({ title: "标签已存在", icon: "none" });
        return;
      }
      const selectedTags = [...this.data.selectedTags, customTag];
      this.setData({ selectedTags, customTag: "" });
    },

    onRemoveTag(e) {
      const tag = e.currentTarget.dataset.tag;
      const selectedTags = this.data.selectedTags.filter((t) => t !== tag);
      this.setData({ selectedTags });
    },

    onClose() {
      this.triggerEvent("close");
    },

    async onSubmit(e) {
      const values = e.detail.value;
      const formData = this.data.formData;

      if (!values.name) {
        wx.showToast({ title: "请输入名称", icon: "none" });
        return;
      }
      if (!values.purchasePrice) {
        wx.showToast({ title: "请输入价格", icon: "none" });
        return;
      }

      // 卖出状态必须填写卖出价格
      if (formData.status === "sold" && !formData.soldPrice) {
        wx.showToast({ title: "请输入卖出价格", icon: "none" });
        return;
      }

      // 直接使用 selectedTags 数组
      const tags = this.data.selectedTags;

      const data = {
        name: values.name,
        purchasePrice: parseInt(values.purchasePrice, 10),
        expectedDays: values.expectedDays
          ? parseInt(values.expectedDays, 10)
          : null,
        purchaseDate: formData.purchaseDate,
        status: formData.status,
        tags,
        notes: values.notes,
      };

      // 根据状态添加额外字段
      if (formData.status === "sold") {
        data.soldPrice = parseInt(formData.soldPrice, 10);
        data.soldDate =
          formData.soldDate || new Date().toISOString().split("T")[0];
      } else if (formData.status === "retired") {
        data.retiredDate =
          formData.retiredDate || new Date().toISOString().split("T")[0];
      }

      wx.showLoading({ title: "保存中..." });

      try {
        if (this.data.isEdit && this.properties.assetId) {
          const updateData = {
            ...data,
            id: this.properties.assetId,
          };
          await assetApi.update(updateData);
          wx.hideLoading();
          wx.showToast({ title: "更新成功" });
        } else {
          await assetApi.create(data);
          wx.hideLoading();
          wx.showToast({ title: "创建成功" });
        }

        this.triggerEvent("success");
        this.onClose();
      } catch (err) {
        wx.hideLoading();
        wx.showToast({ title: "操作失败", icon: "none" });
      }
    },
  },
});
