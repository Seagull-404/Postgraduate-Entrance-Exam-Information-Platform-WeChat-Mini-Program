const app = getApp();
const db = wx.cloud.database();
const usersCollection = db.collection('users');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    // 表单数据
    formData: {
      nickname: '',
      username: '',
      password: '',
      confirmPassword: '',
      avatarUrl: '', // 添加头像URL字段
      phone: '' // 添加手机号字段
    },
    // 表单错误信息
    formErrors: {
      nickname: '',
      username: '',
      password: '',
      confirmPassword: '',
      avatar: '', // 添加头像错误信息字段
      phone: '' // 添加手机号错误信息字段
    },
    // 密码可见性控制
    showPassword: false,
    showConfirmPassword: false,
    // 注册状态
    isRegistering: false,
    tempFilePath: '' // 保存临时文件路径
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    // 页面加载时的初始化逻辑
  },

  /**
   * 头像选择
   */
  chooseAvatar: function() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePath = res.tempFilePaths[0]
        this.setData({
          'formData.avatarUrl': tempFilePath,
          'formErrors.avatar': '', // 清除可能的错误信息
          tempFilePath: tempFilePath
        })
      }
    })
  },

  /**
   * 上传头像到云存储
   */
  uploadAvatar: function() {
    return new Promise((resolve, reject) => {
      if (!this.data.tempFilePath) {
        // 没有选择头像，使用默认头像
        resolve('/images/avatar.png');
        return;
      }

      const cloudPath = `avatars/${new Date().getTime()}-${Math.floor(Math.random() * 1000)}.jpg`;
      
      wx.showLoading({ title: '上传头像中...' });
      
      wx.cloud.uploadFile({
        cloudPath,
        filePath: this.data.tempFilePath,
        success: res => {
          wx.hideLoading();
          if (res.fileID) {
            console.log('头像上传成功，fileID:', res.fileID);
            
            // 获取临时访问链接，方便小程序访问
            wx.cloud.getTempFileURL({
              fileList: [res.fileID],
              success: tempResult => {
                if (tempResult.fileList && tempResult.fileList.length > 0) {
                  const tempFileURL = tempResult.fileList[0].tempFileURL;
                  console.log('获取临时文件URL成功:', tempFileURL);
                  
                  // 同时保存 fileID 和临时URL
                  resolve({
                    fileID: res.fileID,
                    tempFileURL: tempFileURL
                  });
                } else {
                  console.log('未能获取临时URL，直接使用fileID');
                  resolve({
                    fileID: res.fileID,
                    tempFileURL: ''
                  });
                }
              },
              fail: err => {
                console.error('获取临时URL失败，直接使用fileID', err);
                resolve({
                  fileID: res.fileID,
                  tempFileURL: ''
                });
              }
            });
          } else {
            reject(new Error('上传失败'));
          }
        },
        fail: err => {
          wx.hideLoading();
          console.error('上传头像失败：', err);
          reject(err);
        }
      });
    });
  },

  /**
   * 输入框变化处理
   */
  inputChange: function(e) {
    const { field } = e.currentTarget.dataset;
    const { value } = e.detail;
    
    this.setData({
      [`formData.${field}`]: value,
      [`formErrors.${field}`]: ''
    });
  },

  /**
   * 切换密码可见性
   */
  togglePasswordVisibility: function() {
    this.setData({
      showPassword: !this.data.showPassword
    });
  },

  /**
   * 切换确认密码可见性
   */
  toggleConfirmPasswordVisibility: function() {
    this.setData({
      showConfirmPassword: !this.data.showConfirmPassword
    });
  },

  /**
   * 验证表单
   */
  validateForm: function() {
    const { nickname, username, password, confirmPassword, phone } = this.data.formData;
    let isValid = true;
    const formErrors = {
      nickname: '',
      username: '',
      password: '',
      confirmPassword: '',
      avatar: '',
      phone: ''
    };

    // 验证昵称
    if (!nickname || nickname.trim() === '') {
      formErrors.nickname = '请输入昵称';
      isValid = false;
    }

    // 验证账号
    if (!username || username.trim() === '') {
      formErrors.username = '请输入账号';
      isValid = false;
    } else if (username.length < 4) {
      formErrors.username = '账号长度至少为4个字符';
      isValid = false;
    }

    // 验证手机号
    const phoneReg = /^1[3-9]\d{9}$/;
    if (!phone || phone.trim() === '') {
      formErrors.phone = '请输入手机号';
      isValid = false;
    } else if (!phoneReg.test(phone)) {
      formErrors.phone = '手机号格式不正确';
      isValid = false;
    }

    // 验证密码
    if (!password || password.trim() === '') {
      formErrors.password = '请输入密码';
      isValid = false;
    } else if (password.length < 6) {
      formErrors.password = '密码长度至少为6个字符';
      isValid = false;
    }

    // 验证确认密码
    if (!confirmPassword || confirmPassword.trim() === '') {
      formErrors.confirmPassword = '请确认密码';
      isValid = false;
    } else if (password !== confirmPassword) {
      formErrors.confirmPassword = '两次输入的密码不一致';
      isValid = false;
    }

    this.setData({ formErrors });
    return isValid;
  },

  /**
   * 注册处理
   */
  register: async function() {
    if (this.data.isRegistering) return;
    
    // 表单验证
    if (!this.validateForm()) return;
    
    this.setData({ isRegistering: true });
    
    try {
      // 检查用户名是否已存在
      const { data: existingUsersByUsername } = await usersCollection.where({
        username: this.data.formData.username
      }).get();
      
      if (existingUsersByUsername.length > 0) {
        this.setData({
          formErrors: {
            ...this.data.formErrors,
            username: '该账号已存在'
          },
          isRegistering: false
        });
        return;
      }
      
      // 检查手机号是否已存在
      const { data: existingUsersByPhone } = await usersCollection.where({
        phone: this.data.formData.phone
      }).get();
      
      if (existingUsersByPhone.length > 0) {
        this.setData({
          formErrors: {
            ...this.data.formErrors,
            phone: '该手机号已被注册'
          },
          isRegistering: false
        });
        return;
      }

      // 上传头像
      const avatarInfo = await this.uploadAvatar();
      
      // 添加用户到数据库
      const result = await usersCollection.add({
        data: {
          nickname: this.data.formData.nickname,
          username: this.data.formData.username,
          phone: this.data.formData.phone,
          password: this.data.formData.password,
          avatarUrl: avatarInfo.fileID, // 保存头像URL
          createTime: db.serverDate(),
          updateTime: db.serverDate()
        }
      });
      
      if (result._id) {
        wx.showToast({
          title: '注册成功',
          icon: 'success',
          duration: 2000
        });
        
        // 延迟跳转到登录页
        setTimeout(() => {
          wx.navigateTo({
            url: '/pages/user-login/user-login'
          });
        }, 2000);
      }
    } catch (error) {
      console.error('注册失败：', error);
      wx.showToast({
        title: '注册失败，请重试',
        icon: 'none',
        duration: 2000
      });
    } finally {
      this.setData({ isRegistering: false });
    }
  },

  /**
   * 跳转到登录页
   */
  navigateToLogin: function() {
    wx.navigateTo({
      url: '/pages/user-login/user-login'
    });
  }
});
