Component({
  /**
   * 组件的属性列表
   */
  properties: {
    text: {
      type: String,
      value: '加载中...'
    },
    mask: {
      type: Boolean,
      value: false
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    isReady: false
  },

  /**
   * 组件生命周期
   */
  lifetimes: {
    attached() {
      // 组件实例进入页面节点树时执行
      setTimeout(() => {
        this.setData({
          isReady: true
        });
      }, 100);
    }
  },

  /**
   * 组件的方法列表
   */
  methods: {

  }
}) 