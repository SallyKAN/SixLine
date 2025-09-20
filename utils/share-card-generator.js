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
          if (res[0]) {
            this.canvas = res[0].node;
            this.ctx = this.canvas.getContext('2d');
            this.dpr = wx.getSystemInfoSync().pixelRatio;
            resolve();
          } else {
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
      await this.initCanvas();
      
      // 设置canvas尺寸
      this.canvas.width = 750 * this.dpr;
      this.canvas.height = 1000 * this.dpr;
      this.ctx.scale(this.dpr, this.dpr);
      
      // 绘制各个部分
      this.drawBackground();
      this.drawGeometricShapes();
      this.drawTopDecoration();
      this.drawMainTitle();
      this.drawChallengeCard(challenge);
      this.drawProgressInfo(challenge);
      this.drawBottomDecoration();
      
      // 导出图片
      return new Promise((resolve, reject) => {
        wx.canvasToTempFilePath({
          canvas: this.canvas,
          success: (res) => resolve(res.tempFilePath),
          fail: (error) => reject(error)
        });
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * 绘制背景
   */
  drawBackground() {
    const gradient = this.ctx.createLinearGradient(0, 0, 750, 1000);
    gradient.addColorStop(0, '#1a1a1a');
    gradient.addColorStop(0.3, '#2a2a2a');
    gradient.addColorStop(0.7, '#1f1f1f');
    gradient.addColorStop(1, '#0f0f0f');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, 750, 1000);
  }

  /**
   * 绘制几何装饰图形
   */
  drawGeometricShapes() {
    // 绘制多个装饰性圆圈
    const circles = [
      { x: 650, y: 80, r: 60, color: 'rgba(255, 71, 87, 0.15)' },
      { x: 100, y: 150, r: 40, color: 'rgba(255, 107, 107, 0.12)' },
      { x: 680, y: 300, r: 30, color: 'rgba(255, 167, 38, 0.1)' },
      { x: 50, y: 400, r: 50, color: 'rgba(156, 39, 176, 0.08)' },
      { x: 700, y: 600, r: 35, color: 'rgba(25, 118, 210, 0.1)' }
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
    this.ctx.moveTo(0, 200);
    this.ctx.lineTo(200, 200);
    this.ctx.stroke();
    
    this.ctx.strokeStyle = 'rgba(255, 107, 107, 0.15)';
    this.ctx.beginPath();
    this.ctx.moveTo(550, 0);
    this.ctx.lineTo(550, 150);
    this.ctx.stroke();
  }

  /**
   * 绘制顶部装饰
   */
  drawTopDecoration() {
    // 绘制顶部渐变条
    const gradient = this.ctx.createLinearGradient(0, 0, 750, 0);
    gradient.addColorStop(0, '#ff4757');
    gradient.addColorStop(0.5, '#ff6b6b');
    gradient.addColorStop(1, '#ff4757');
    
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, 750, 8);
    
    // 绘制装饰性点
    for (let i = 0; i < 15; i++) {
      this.ctx.fillStyle = `rgba(255, 255, 255, ${0.3 - i * 0.02})`;
      this.ctx.beginPath();
      this.ctx.arc(50 + i * 45, 4, 2, 0, 2 * Math.PI);
      this.ctx.fill();
    }
  }

  /**
   * 绘制主标题区域
   */
  drawMainTitle() {
    // 绘制主标题背景
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    this.ctx.fillRect(50, 50, 650, 120);
    this.ctx.strokeStyle = 'rgba(255, 71, 87, 0.3)';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(50, 50, 650, 120);
    
    // 绘制主标题
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 48px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('浮络', 375, 100);
    
    // 绘制副标题
    this.ctx.fillStyle = '#cccccc';
    this.ctx.font = '24px sans-serif';
    this.ctx.fillText('验证浮络理论', 375, 140);
    
    // 绘制装饰性图标
    this.ctx.fillStyle = '#ff4757';
    this.ctx.font = '36px sans-serif';
    this.ctx.fillText('🌐', 375, 180);
  }

  /**
   * 绘制挑战信息卡片
   */
  drawChallengeCard(challenge) {
    // 绘制卡片背景
    const gradient = this.ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0.02)');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(75, 200, 600, 300);
    
    // 绘制卡片边框
    this.ctx.strokeStyle = 'rgba(255, 71, 87, 0.4)';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(75, 200, 600, 300);
    
    // 绘制挑战标题
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 32px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('我正在挑战连接', 375, 250);
    
    // 绘制目标名称（带渐变效果）
    const targetGradient = this.ctx.createLinearGradient(150, 0, 600, 0);
    targetGradient.addColorStop(0, '#ff4757');
    targetGradient.addColorStop(0.5, '#ff6b6b');
    targetGradient.addColorStop(1, '#ff4757');
    this.ctx.fillStyle = targetGradient;
    this.ctx.font = 'bold 36px sans-serif';
    this.ctx.fillText(challenge.target, 375, 300);
    
    // 绘制挑战描述
    if (challenge.description) {
      this.ctx.fillStyle = '#cccccc';
      this.ctx.font = '24px sans-serif';
      this.ctx.fillText(challenge.description, 375, 340);
    }
    
    // 绘制装饰性元素
    this.ctx.fillStyle = 'rgba(255, 71, 87, 0.2)';
    this.ctx.font = '48px sans-serif';
    this.ctx.fillText('🎯', 375, 380);
  }

  /**
   * 绘制进度信息
   */
  drawProgressInfo(challenge) {
    // 绘制进度条背景
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    this.ctx.fillRect(150, 550, 450, 20);
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(150, 550, 450, 20);
    
    // 绘制进度条
    const progressWidth = 450 * (challenge.steps / 6);
    const progressGradient = this.ctx.createLinearGradient(150, 0, 150 + progressWidth, 0);
    progressGradient.addColorStop(0, '#ff4757');
    progressGradient.addColorStop(0.5, '#ff6b6b');
    progressGradient.addColorStop(1, '#ff4757');
    this.ctx.fillStyle = progressGradient;
    this.ctx.fillRect(150, 550, progressWidth, 20);
    
    // 绘制步数信息
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 28px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(`当前步数: ${challenge.steps}/6`, 375, 600);
    
    // 绘制分享文案
    this.ctx.fillStyle = '#cccccc';
    this.ctx.font = '24px sans-serif';
    this.ctx.fillText('快来帮我一起完成挑战！', 375, 640);
  }

  /**
   * 绘制底部装饰
   */
  drawBottomDecoration() {
    // 绘制底部渐变条
    const gradient = this.ctx.createLinearGradient(0, 0, 750, 0);
    gradient.addColorStop(0, '#ff4757');
    gradient.addColorStop(0.5, '#ff6b6b');
    gradient.addColorStop(1, '#ff4757');
    
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 920, 750, 8);
    
    // 绘制小程序码提示区域
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    this.ctx.fillRect(275, 750, 200, 150);
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(275, 750, 200, 150);
    
    // 绘制小程序码图标
    this.ctx.fillStyle = '#ff4757';
    this.ctx.font = '48px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('📱', 375, 820);
    
    // 绘制提示文字
    this.ctx.fillStyle = '#999999';
    this.ctx.font = '20px sans-serif';
    this.ctx.fillText('扫码参与挑战', 375, 870);
    
    // 绘制装饰性点
    for (let i = 0; i < 10; i++) {
      this.ctx.fillStyle = `rgba(255, 71, 87, ${0.4 - i * 0.04})`;
      this.ctx.beginPath();
      this.ctx.arc(50 + i * 65, 940, 3, 0, 2 * Math.PI);
      this.ctx.fill();
    }
  }
}

export default ShareCardGenerator; 