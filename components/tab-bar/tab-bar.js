// components/tab-bar/tab-bar.js
Component({
  properties: {
    selected: {
      type: Number,
      value: 0
    }
  },
  
  data: {
    selected: 0
  },
  
  methods: {
    switchTab(e) {
      const data = e.currentTarget.dataset;
      const url = data.path;
      
      wx.switchTab({
        url: url
      });
      
      this.setData({
        selected: data.index
      });
    }
  }
}); 