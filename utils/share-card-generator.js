/**
 * 分享卡片生成工具类
 */
class ShareCardGenerator {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.dpr = 1;
  }

  /**
   * 初始化Canvas
   */
  async initCanvas() {
    return new Promise((resolve, reject) => {
      const query = wx.createSelectorQuery();
      query.select('#shareCanvas')
        .fields({ node: true, size: true })
        .exec((res) => {
          console.log('Canvas查询结果:', res);
          if (res[0]) {
            this.canvas = res[0].node;
            this.ctx = this.canvas.getContext('2d');
            this.dpr = wx.getSystemInfoSync().pixelRatio;
            console.log('Canvas初始化成功，dpr:', this.dpr);
            resolve();
          } else {
            console.error('Canvas not found');
            reject(new Error('Canvas not found'));
          }
        });
    });
  }

  /**
   * 生成分享卡片
   */
  async generateShareCard(challenge) {
    try {
      console.log('ShareCardGenerator: 开始生成分享卡片，挑战数据:', challenge);
      await this.initCanvas();
      
      // 设置canvas尺寸 - 使用微信推荐的分享图片尺寸 5:4 比例
      this.canvas.width = 400 * this.dpr;
      this.canvas.height = 320 * this.dpr;
      this.ctx.scale(this.dpr, this.dpr);
      console.log('ShareCardGenerator: Canvas尺寸设置完成', this.canvas.width, this.canvas.height);
      
      // 绘制各个部分
      console.log('ShareCardGenerator: 开始绘制背景');
      this.drawBackground();
      this.drawGeometricShapes();
      this.drawTopDecoration();
      this.drawMainTitle();
      console.log('ShareCardGenerator: 开始绘制挑战卡片');
      this.drawChallengeCard(challenge);
      this.drawProgressInfo(challenge);
      this.drawBottomDecoration();
      console.log('ShareCardGenerator: 绘制完成，开始导出图片');
      
      // 导出图片
      return new Promise((resolve, reject) => {
        wx.canvasToTempFilePath({
          canvas: this.canvas,
          fileType: 'png', // 使用png格式，确保质量
          quality: 1.0, // 最高质量
          success: (res) => {
            console.log('ShareCardGenerator: 图片导出成功，路径:', res.tempFilePath);
            resolve(res.tempFilePath);
          },
          fail: (error) => {
            console.error('ShareCardGenerator: 图片导出失败:', error);
            reject(error);
          }
        });
      });
    } catch (error) {
      console.error('ShareCardGenerator: 生成分享卡片失败:', error);
      throw error;
    }
  }

  /**
   * 绘制背景
   */
  drawBackground() {
    const gradient = this.ctx.createLinearGradient(0, 0, 400, 320);
    gradient.addColorStop(0, '#1a1a1a');
    gradient.addColorStop(0.3, '#2a2a2a');
    gradient.addColorStop(0.7, '#1f1f1f');
    gradient.addColorStop(1, '#0f0f0f');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, 400, 320);
  }

  /**
   * 绘制几何装饰图形
   */
  drawGeometricShapes() {
    // 绘制多个装饰性圆圈
    const circles = [
      { x: 330, y: 40, r: 25, color: 'rgba(255, 71, 87, 0.15)' },
      { x: 70, y: 80, r: 20, color: 'rgba(255, 107, 107, 0.12)' },
      { x: 360, y: 160, r: 15, color: 'rgba(255, 167, 38, 0.1)' },
      { x: 40, y: 230, r: 22, color: 'rgba(156, 39, 176, 0.08)' },
      { x: 370, y: 270, r: 15, color: 'rgba(25, 118, 210, 0.1)' }
    ];
    
    circles.forEach(circle => {
      this.ctx.fillStyle = circle.color;
      this.ctx.beginPath();
      this.ctx.arc(circle.x, circle.y, circle.r, 0, 2 * Math.PI);
      this.ctx.fill();
    });
    
    // 绘制装饰性线条
    this.ctx.strokeStyle = 'rgba(255, 71, 87, 0.2)';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(0, 90);
    this.ctx.lineTo(120, 90);
    this.ctx.stroke();
    
    this.ctx.strokeStyle = 'rgba(255, 107, 107, 0.15)';
    this.ctx.beginPath();
    this.ctx.moveTo(300, 0);
    this.ctx.lineTo(300, 80);
    this.ctx.stroke();
  }

  /**
   * 绘制顶部装饰
   */
  drawTopDecoration() {
    // 绘制顶部渐变条
    const gradient = this.ctx.createLinearGradient(0, 0, 400, 0);
    gradient.addColorStop(0, '#ff4757');
    gradient.addColorStop(0.5, '#ff6b6b');
    gradient.addColorStop(1, '#ff4757');
    
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, 400, 5);
  }

  /**
   * 绘制主标题区域
   */
  drawMainTitle() {
    // 绘制主标题
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 24px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('浮络', 200, 40);
    
    // 绘制副标题
    this.ctx.fillStyle = '#cccccc';
    this.ctx.font = '14px sans-serif';
    this.ctx.fillText('验证浮络理论', 200, 65);
  }

  /**
   * 绘制挑战信息卡片
   */
  drawChallengeCard(challenge) {
    // 绘制挑战标题
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 18px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('我正在挑战连接', 200, 110);
    
    // 绘制目标名称
    this.ctx.fillStyle = '#ff4757';
    this.ctx.font = 'bold 22px sans-serif';
    this.ctx.fillText(challenge.target, 200, 150);
    
    // 绘制装饰性元素
    this.ctx.fillStyle = '#ff4757';
    this.ctx.font = '32px sans-serif';
    this.ctx.fillText('🎯', 200, 190);
  }

  /**
   * 绘制进度信息
   */
  drawProgressInfo(challenge) {
    // 绘制步数信息
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 16px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(`当前步数: ${challenge.steps}/6`, 200, 240);
    
    // 绘制分享文案
    this.ctx.fillStyle = '#cccccc';
    this.ctx.font = '14px sans-serif';
    this.ctx.fillText('快来帮我一起完成挑战！', 200, 270);
  }

  /**
   * 绘制底部装饰
   */
  drawBottomDecoration() {
    // 绘制底部渐变条
    const gradient = this.ctx.createLinearGradient(0, 0, 400, 0);
    gradient.addColorStop(0, '#ff4757');
    gradient.addColorStop(0.5, '#ff6b6b');
    gradient.addColorStop(1, '#ff4757');
    
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 310, 400, 5);
  }
}

export default ShareCardGenerator; 