				document.addEventListener('DOMContentLoaded', () => {
  // 初始化画布
  const canvas = document.getElementById('sectionCanvas');
  const ctx = canvas.getContext('2d');
  let dpr = window.devicePixelRatio || 1;
  
  // 设置画布尺寸（考虑设备像素比）
  function initCanvas() {
    canvas.width = 300 * dpr;
    canvas.height = 300 * dpr;
    ctx.scale(dpr, dpr);
    drawSection();
  }

  // 绘制截面
  function drawSection(params = {}) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const {
      b = 250,
      h = 500,
      x = 100,
      tensileCount = 2,
      tensileDiameter = 12,
      compressiveCount = 0,
      compressiveDiameter = 12
    } = params;

    // 缩放比例
    const maxDim = Math.max(b, h);
    const scale = (300 - 60) / maxDim;
    const offsetX = (300 - b * scale) / 2;
    const offsetY = 30;

    // 绘制截面外框
    ctx.beginPath();
    ctx.rect(offsetX, offsetY, b * scale, h * scale);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#333';
    ctx.stroke();

    // 绘制受压区
    ctx.beginPath();
    ctx.rect(offsetX, offsetY, b * scale, x * scale);
    ctx.fillStyle = '#f0f0f0';
    ctx.fill();
    ctx.stroke();

    // 绘制受拉钢筋
    if (tensileCount > 0) {
      const spacing = (b * scale - 40) / (tensileCount + 1);
      for (let i = 1; i <= tensileCount; i++) {
        const steelX = offsetX + 20 + spacing * i;
        const steelY = offsetY + h * scale - 20;
        drawSteelBar(steelX, steelY, tensileDiameter * scale / 8);
      }
    }

    // 绘制受压钢筋
    if (compressiveCount > 0) {
      const spacing = (b * scale - 40) / (compressiveCount + 1);
      for (let i = 1; i <= compressiveCount; i++) {
        const steelX = offsetX + 20 + spacing * i;
        const steelY = offsetY + 20;
        drawSteelBar(steelX, steelY, compressiveDiameter * scale / 8);
      }
    }
  }

  // 绘制钢筋
  function drawSteelBar(x, y, radius) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fillStyle = '#666';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.6, 0, 2 * Math.PI);
    ctx.fillStyle = '#999';
    ctx.fill();
  }

  // 计算按钮事件
  document.getElementById('calculateBtn').addEventListener('click', () => {
    try {
      // 获取输入参数
      const params = {
        bendingMoment: parseFloat(document.getElementById('bendingMoment').value) || 0,
        sectionWidth: parseFloat(document.getElementById('sectionWidth').value) || 0,
        sectionHeight: parseFloat(document.getElementById('sectionHeight').value) || 0,
        concreteGradeIndex: parseInt(document.getElementById('concreteGrade').value),
        tensileSteelIndex: parseInt(document.getElementById('tensileSteel').value),
        tensileDiameterIndex: parseInt(document.getElementById('tensileDiameter').value),
        compressiveSteelIndex: parseInt(document.getElementById('compressiveSteel').value),
        compressiveDiameterIndex: parseInt(document.getElementById('compressiveDiameter').value),
        tensileCoverIndex: parseInt(document.getElementById('tensileCover').value),
        safetyLevelIndex: parseInt(document.getElementById('safetyLevel').value)
      };

      // 执行计算
      const result = util.calculate(params);

      // 更新结果显示
      document.getElementById('calcTensileArea').textContent = result.calcTensileArea.toFixed(2);
      document.getElementById('tensileSteelArea').textContent = result.tensileSteelArea.toFixed(2);
      document.getElementById('tensileSteelCount').textContent = result.tensileSteelCount;
      document.getElementById('calcCompressiveArea').textContent = result.calcCompressiveArea.toFixed(2);
      document.getElementById('compressiveSteelArea').textContent = result.compressiveSteelArea.toFixed(2);
      document.getElementById('compressiveSteelCount').textContent = result.compressiveSteelCount;
      document.getElementById('compressionHeight').textContent = result.x.toFixed(2);

      // 重绘画布
      drawSection({
        b: params.sectionWidth,
        h: params.sectionHeight,
        x: result.x,
        tensileCount: parseInt(result.tensileSteelCount),
        tensileDiameter: parseInt(params.tensileDiameterIndex),
        compressiveCount: parseInt(result.compressiveSteelCount),
        compressiveDiameter: parseInt(params.compressiveDiameterIndex)
      });

    } catch (err) {
      alert(err.message);
    }
  });

  // 重绘按钮事件
  document.getElementById('redrawBtn').addEventListener('click', () => {
    drawSection();
  });

  // 退出按钮事件
  document.getElementById('exitBtn').addEventListener('click', () => {
    if (confirm('确定要退出吗？')) {
      window.close(); // 仅在弹出窗口中有效
    }
  });

  // 初始化
  initCanvas();
});