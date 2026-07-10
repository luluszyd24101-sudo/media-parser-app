import { request } from '../../utils/request';
import { getClipboardData, copyToClipboard } from '../../utils/clipboard';

Page({
  data: {
    inputValue: '',
    loading: false,
    errorMsg: '',
    result: {
      video_url: '',
      cover_url: '',
      title: '',
      platform: '',
      author: null,
      image_list: []
    }
  },

  onInput(e) {
    this.setData({ inputValue: e.detail.value });
  },

  doPaste() {
    getClipboardData()
      .then(text => {
        this.setData({ inputValue: text });
        wx.showToast({ title: '已粘贴', icon: 'none', duration: 1200 });
      })
      .catch(() => {
        wx.showToast({ title: '剪贴板无内容', icon: 'none', duration: 1200 });
      });
  },

  clearInput() {
    this.setData({
      inputValue: '',
      errorMsg: '',
      result: { video_url: '', cover_url: '', title: '', platform: '', author: null, image_list: [] }
    });
  },

  extractUrl(text) {
    const pattern = /https?:\/\/(?:www\.|[-a-zA-Z0-9.@:%_+~#=]{1,256}\.[a-zA-Z0-9()]{1,6})[^\s]*/g;
    const match = text.match(pattern);
    return match ? match[0] : null;
  },

  onSubmit() {
    if (this.data.loading) return;

    const text = this.data.inputValue.trim();
    if (!text) {
      wx.showToast({ title: '请先粘贴或输入链接', icon: 'none' });
      return;
    }

    const url = this.extractUrl(text);
    if (!url) {
      wx.showToast({ title: '未检测到有效链接', icon: 'none' });
      return;
    }

    this.setData({
      loading: true,
      errorMsg: '',
      result: { video_url: '', cover_url: '', title: '', platform: '', author: null, image_list: [] }
    });

    request('/api/parse', {
      method: 'POST',
      data: { text: url }
    })
      .then(res => {
        if (res.retcode === 200 && res.data) {
          const d = res.data;
          if (!d.video_url && (!d.image_list || d.image_list.length === 0)) {
            this.setData({ errorMsg: '解析成功但未获取到视频/图片', loading: false });
            return;
          }
          this.setData({
            result: {
              video_url: d.video_url || '',
              cover_url: d.cover_url || '',
              title: d.title || '',
              platform: d.platform || '',
              author: d.author || null,
              image_list: d.image_list || []
            },
            loading: false
          });
        } else {
          this.setData({ errorMsg: res.retdesc || '解析失败', loading: false });
        }
      })
      .catch(err => {
        this.setData({ errorMsg: '网络异常，请稍后重试', loading: false });
        console.error('Parse error:', err);
      });
  },

  saveVideo() {
    const { video_url } = this.data.result;
    if (!video_url) return;

    wx.showLoading({ title: '下载中...', mask: true });

    wx.downloadFile({
      url: video_url,
      success: (res) => {
        if (res.statusCode !== 200) {
          wx.hideLoading();
          wx.showToast({ title: '下载失败', icon: 'none' });
          return;
        }
        wx.saveVideoToPhotosAlbum({
          filePath: res.tempFilePath,
          success: () => {
            wx.hideLoading();
            wx.showToast({ title: '保存成功', icon: 'success' });
          },
          fail: (err) => {
            wx.hideLoading();
            if (err.errMsg && err.errMsg.includes('auth deny')) {
              wx.showToast({ title: '需授权相册权限', icon: 'none' });
            } else {
              copyToClipboard(video_url);
              wx.showToast({ title: '已复制链接到剪贴板', icon: 'none' });
            }
          }
        });
      },
      fail: () => {
        wx.hideLoading();
        copyToClipboard(video_url);
        wx.showToast({ title: '下载失败，链接已复制', icon: 'none' });
      }
    });
  },

  copyLink() {
    const { video_url } = this.data.result;
    if (video_url) {
      copyToClipboard(video_url);
      wx.showToast({ title: '链接已复制', icon: 'none' });
    }
  },

  previewImage(e) {
    const urls = this.data.result.image_list.map(img =>
      typeof img === 'string' ? img : (img.url || img)
    );
    wx.previewImage({
      current: e.currentTarget.dataset.url,
      urls: urls
    });
  },

  onVideoError() {
    wx.showToast({ title: '视频加载异常，可尝试复制链接', icon: 'none', duration: 2000 });
  }
});
