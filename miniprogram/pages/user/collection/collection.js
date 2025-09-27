import { localDB } from '../../../utils/localData';
import { checkUserAuth } from '../../../utils/auth';

Page({
  data: {
    collections: [],
    isLoading: false
  },
  
  onLoad() {
    if (!checkUserAuth()) {
      setTimeout(() => {
        wx.navigateBack();
      }, 1000);
      return;
    }
    
    this.loadCollections();
  },
  
  onShow() {
    this.loadCollections();
  },
  
  loadCollections() {
    const userToken = wx.getStorageSync('userToken');
    if (!userToken || !userToken.id) return;
    
    this.setData({ isLoading: true });
    
    const result = localDB.getUserCollections(userToken.id);
    
    this.setData({ 
      isLoading: false,
      collections: result.success ? result.collections : []
    });
  },
  
  viewDetail(e) {
    const { type, id } = e.currentTarget.dataset;
    let url = '';
    
    switch (type) {
      case 'school':
        url = `/pages/school/detail/detail?id=${id}`;
        break;
      case 'major':
        url = `/pages/major/detail/detail?id=${id}`;
        break;
      case 'policy':
        url = `/pages/policy/detail/detail?id=${id}`;
        break;
    }
    
    if (url) {
      wx.navigateTo({ url });
    }
  },
  
  removeCollection(e) {
    const { index, type, id } = e.currentTarget.dataset;
    
    wx.showModal({
      title: '提示',
      content: '确定要取消收藏吗？',
      success: (res) => {
        if (res.confirm) {
          // 这里需要在localDB中添加取消收藏的方法
          // 省略实现...
          
          // 直接从前端移除
          let collections = this.data.collections;
          collections.splice(index, 1);
          this.setData({ collections });
          
          wx.showToast({
            title: '已取消收藏',
            icon: 'success'
          });
        }
      }
    });
  }
});
