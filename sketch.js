let grasses = [];
let bubbles = []; // 儲存氣泡的陣列

function setup() {
  let canvas = createCanvas(windowWidth, windowHeight);
  canvas.style('pointer-events', 'none'); // 讓滑鼠事件穿透 Canvas，使 iframe 可被操作

  // 建立 iframe
  let iframe = createElement('iframe');
  iframe.attribute('src', 'https://www.et.tku.edu.tw');
  iframe.position(0, 0);
  iframe.size(windowWidth, windowHeight);
  iframe.style('border', 'none');
  iframe.style('z-index', '-1'); // 設定層級在最底層

  let colors = ['#4f772d', '#606c38', '#3a5a40', '#8cb369', '#385a36'];
  for (let i = 0; i < 50; i++) {
    grasses.push({
      color: random(colors),
      offset: random(100), // 讓每根草的搖晃頻率有些微不同
      x: random(width), // 改為隨機位置，允許重疊
      thickness: random(30, 60), // 水草粗細
      grassHeight: random(height * 0.2, height * 0.66), // 水草高度
      shakeFreq: random(0.005, 0.03) // 搖晃的頻率
    });
  }
}

function draw() {
  clear(); // 清除畫布，確保透明度正確
  background('rgba(142, 202, 230, 0.2)'); // 設定背景顏色為 #8ecae6 且透明度 0.2
  blendMode(BLEND); // 設定混合模式，處理顏色的透明混合

  let startY = height;
  let segmentHeight = 5; // 減少間距讓曲線更平滑

  strokeCap(ROUND); // 讓線條端點變圓，視覺更圓滑
  noFill();

  for (let j = 0; j < grasses.length; j++) {
    let g = grasses[j];
    let c = color(g.color); // 將 HEX 顏色轉為 p5 顏色物件
    c.setAlpha(150); // 設定透明度 (0-255)，數值越小越透明
    stroke(c);
    strokeWeight(g.thickness); // 套用水草粗細
    let startX = g.x; // 套用隨機位置
    let numSegments = floor(g.grassHeight / segmentHeight); // 根據高度計算節點數

    beginShape();
    for (let i = 0; i < numSegments; i++) {
      let y = startY - i * segmentHeight;
      // 加入 g.offset 讓每根草的雜訊波形不同
      // 使用 g.shakeFreq 控制搖晃頻率
      // 調整參數：降低 noise 頻率 (0.01) 讓線條較直，增加 map 範圍係數 (6, 25) 讓擺動變大
      let xOffset = map(noise(i * 0.01 + g.offset, frameCount * g.shakeFreq), 0, 1, -(i * 6 + 25), (i * 6 + 25));
      
      if (i === 0) curveVertex(startX + xOffset, y);
      curveVertex(startX + xOffset, y);
      if (i === numSegments - 1) curveVertex(startX + xOffset, y);
    }
    endShape();
  }

  // --- 氣泡相關邏輯 ---
  // 隨機產生氣泡
  if (random(1) < 0.03) { // 每一幀有 3% 機率產生新氣泡
    bubbles.push(new Bubble());
  }

  // 更新並繪製氣泡
  for (let i = bubbles.length - 1; i >= 0; i--) {
    let b = bubbles[i];
    b.update();
    b.display();
    if (b.isDead()) {
      bubbles.splice(i, 1);
    }
  }
}

// 定義氣泡類別
class Bubble {
  constructor() {
    this.x = random(width);
    this.y = height + 10; // 從視窗底部下方一點點開始
    this.size = random(10, 20);
    this.speed = random(1, 3);
    this.popHeight = random(height * 0.1, height * 0.8); // 設定隨機的破裂高度
    this.popping = false; // 是否正在破裂
    this.alpha = 255; // 透明度
  }

  update() {
    if (this.popping) {
      this.size += 2; // 破掉時快速變大
      this.alpha -= 15; // 破掉時透明度快速降低
    } else {
      this.y -= this.speed;
      this.x += sin(this.y * 0.05 + frameCount * 0.05) * 0.5; // 輕微左右搖晃
      if (this.y < this.popHeight) {
        this.popping = true; // 到達高度，開始破裂
      }
    }
  }

  display() {
    if (this.popping) {
      noFill();
      stroke(255, this.alpha);
      strokeWeight(2);
      circle(this.x, this.y, this.size); // 破裂效果：空心圓擴散
    } else {
      noStroke();
      fill(255, 127); // 白色，透明度 0.5 (127/255)
      circle(this.x, this.y, this.size); // 正常氣泡：半透明實心圓

      // 氣泡上的白色亮點圓圈
      fill(255, 178); // 白色，透明度 0.7 (178/255)
      circle(this.x + this.size * 0.2, this.y - this.size * 0.2, this.size * 0.4);
    }
  }

  isDead() {
    return (this.popping && this.alpha <= 0); // 當完全透明時移除
  }
}
