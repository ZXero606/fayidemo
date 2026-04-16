/**
 * CONFIG 配置区：
 * 1. companyName：公司名称
 * 2. logoPath：Logo 图片路径
 * 3. frameTexts：每一帧对应的说明文字
 * 4. imagePath：图片文件夹路径
 * 5. imageExt：图片后缀
 */
const CONFIG = {
  companyName: "贵州科技出版社",
  logoPath: "./assets/logo.png",
  imagePath: "./images/",
  imageExt: "jpg",
  frameTexts: [
    "第 1 帧：主图形处于起始角度，适合展示整体外观。",
    "第 2 帧：图形轻微旋转，开始表现连续变化过程。",
    "第 3 帧：连接模块继续移动，画面节奏更加明显。",
    "第 4 帧：中心结构稳定，周边节点保持统一风格。",
    "第 5 帧：主视觉向右上方推进，适合做过程演示。",
    "第 6 帧：外圈和中心层次更清晰，细节变化更明显。",
    "第 7 帧：连接点进入中段位置，动画感更加自然。",
    "第 8 帧：画面进入过渡阶段，结构变化保持平滑。",
    "第 9 帧：中间帧用于承接前后动作，便于用户观察。",
    "第 10 帧：核心组件接近正向展示，视觉最平衡。",
    "第 11 帧：开始进入后半程，轨迹继续平顺移动。",
    "第 12 帧：辅助节点和底部模块同步变化，保持统一。",
    "第 13 帧：旋转角度进一步展开，节奏仍然稳定。",
    "第 14 帧：重点结构开始向终点姿态过渡。",
    "第 15 帧：此时画面已明显区别于起始状态。",
    "第 16 帧：连接圆点继续沿轨道移动，变化流畅。",
    "第 17 帧：整体构图保持居中，适合企业展示场景。",
    "第 18 帧：接近收尾阶段，旋转趋势逐步稳定下来。",
    "第 19 帧：终点前一帧，用于展示完整过程的末段。",
    "第 20 帧：最终姿态完成，可作为收尾定格画面。"
  ]
};

// 页面中会用到的 DOM 元素。
const companyLogo = document.getElementById("companyLogo");
const companyName = document.getElementById("companyName");
const frameCanvas = document.getElementById("frameCanvas");
const frameText = document.getElementById("frameText");
const frameSlider = document.getElementById("frameSlider");
const frameIndexLabel = document.getElementById("frameIndexLabel");

// Canvas 的绘图上下文。
const context = frameCanvas.getContext("2d");

// 运行状态集中在这里，后续维护更容易看懂。
const state = {
  loadedImages: [],
  currentFrameIndex: 0,
  targetFrameIndex: 0,
  renderScheduled: false,
  frameWidth: 1200,
  frameHeight: 800
};

/**
 * 按 0001、0002 这种格式补零。
 * 这样就能自动拼出图片文件名。
 */
function padNumber(value, length = 4) {
  return String(value).padStart(length, "0");
}

/**
 * 根据索引生成一张图片路径。
 * 传入 1 会得到 ./images/0001.jpg
 */
function buildImageUrl(frameNumber) {
  return `${CONFIG.imagePath}${padNumber(frameNumber)}.${CONFIG.imageExt}`;
}

/**
 * 把配置区里的品牌信息写进页面。
 * 修改公司名称和 Logo 时，只需要改 CONFIG 即可。
 */
function applyBranding() {
  companyLogo.src = CONFIG.logoPath;
  companyName.textContent = CONFIG.companyName;
}

/**
 * 发现当前项目中连续存在的图片数量。
 * 因为静态页面无法直接读取本地文件夹列表，
 * 所以这里使用“按顺序试探加载”的方式自动统计。
 */
async function discoverFrameUrls(maxProbe = 500) {
  const urls = [];

  for (let index = 1; index <= maxProbe; index += 1) {
    const url = buildImageUrl(index);

    try {
      // 这里等待单张图片加载成功，再继续检测下一张。
      // 一旦遇到第一张不存在的图片，就认为序列到此结束。
      await loadSingleImage(url);
      urls.push(url);
    } catch (error) {
      break;
    }
  }

  return urls;
}

/**
 * 预加载单张图片。
 * Promise 版本写法更方便和 async/await 配合。
 */
function loadSingleImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`图片加载失败：${url}`));
    image.src = url;
  });
}

/**
 * 预加载全部帧图片。
 * 这样拖动滑动条时就不会一边加载一边闪烁。
 */
async function preloadFrames(frameUrls) {
  const imageList = await Promise.all(frameUrls.map((url) => loadSingleImage(url)));
  state.loadedImages = imageList;

  if (imageList[0]) {
    state.frameWidth = imageList[0].naturalWidth || 1200;
    state.frameHeight = imageList[0].naturalHeight || 800;
  }
}

/**
 * 根据容器宽度和图片比例，动态设置 Canvas 的真实尺寸。
 * 同时兼顾高分屏，避免图像模糊。
 */
function resizeCanvas() {
  const wrapper = frameCanvas.parentElement;
  const wrapperWidth = wrapper.clientWidth;
  const ratio = state.frameHeight / state.frameWidth;
  const cssWidth = wrapperWidth;
  const cssHeight = Math.max(Math.round(cssWidth * ratio), 220);
  const dpr = window.devicePixelRatio || 1;

  frameCanvas.style.width = `${cssWidth}px`;
  frameCanvas.style.height = `${cssHeight}px`;
  frameCanvas.width = Math.round(cssWidth * dpr);
  frameCanvas.height = Math.round(cssHeight * dpr);

  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  scheduleRender();
}

/**
 * 统一更新底部注释和序号。
 * 如果图片数量比注释多，自动提供默认说明。
 */
function updateFrameText(frameIndex) {
  const fallbackText = `第 ${frameIndex + 1} 帧：当前帧暂无单独注释，请在 CONFIG.frameTexts 中补充。`;
  frameText.textContent = CONFIG.frameTexts[frameIndex] || fallbackText;
  frameIndexLabel.textContent = `${String(frameIndex + 1).padStart(2, "0")} / ${String(state.loadedImages.length).padStart(2, "0")}`;
}

/**
 * 更新滑动条背景填充比例，让用户更直观看到当前位置。
 */
function updateSliderProgress(frameIndex) {
  const maxValue = Number(frameSlider.max) || 1;
  const progress = maxValue === 0 ? 100 : (frameIndex / maxValue) * 100;
  frameSlider.style.setProperty("--progress", `${progress}%`);
}

/**
 * 真正执行绘制的函数。
 * 使用 requestAnimationFrame 统一在浏览器下一帧绘制，滑动时更顺滑。
 */
function renderFrame() {
  state.renderScheduled = false;

  const image = state.loadedImages[state.targetFrameIndex];

  if (!image) {
    return;
  }

  const canvasCssWidth = frameCanvas.clientWidth;
  const canvasCssHeight = frameCanvas.clientHeight;

  // 每次绘制前先铺纯白，避免透明图片或缩放时出现黑底。
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvasCssWidth, canvasCssHeight);

  // 让图片在 Canvas 中完整显示，并始终居中。
  const imageRatio = image.naturalWidth / image.naturalHeight;
  const canvasRatio = canvasCssWidth / canvasCssHeight;

  let drawWidth = canvasCssWidth;
  let drawHeight = canvasCssHeight;

  if (imageRatio > canvasRatio) {
    drawHeight = drawWidth / imageRatio;
  } else {
    drawWidth = drawHeight * imageRatio;
  }

  const drawX = (canvasCssWidth - drawWidth) / 2;
  const drawY = (canvasCssHeight - drawHeight) / 2;

  context.drawImage(image, drawX, drawY, drawWidth, drawHeight);

  state.currentFrameIndex = state.targetFrameIndex;
  updateFrameText(state.currentFrameIndex);
  updateSliderProgress(state.currentFrameIndex);
}

/**
 * 如果本轮还没有安排绘制，就请求浏览器在下一帧执行 render。
 * 这样快速拖动滑动条时，只会绘制最新状态。
 */
function scheduleRender() {
  if (state.renderScheduled) {
    return;
  }

  state.renderScheduled = true;
  window.requestAnimationFrame(renderFrame);
}

/**
 * 初始化滑动条。
 * max 值会根据真实加载到的图片数量自动设置。
 */
function setupSlider() {
  const maxIndex = Math.max(state.loadedImages.length - 1, 0);
  frameSlider.min = "0";
  frameSlider.max = String(maxIndex);
  frameSlider.value = "0";
  updateSliderProgress(0);

  // input 事件会在拖动过程中持续触发，适合做实时逐帧切换。
  frameSlider.addEventListener("input", (event) => {
    state.targetFrameIndex = Number(event.target.value);
    scheduleRender();
  });
}

/**
 * 项目入口：
 * 1. 写入品牌信息
 * 2. 自动发现图片数量
 * 3. 预加载全部图片
 * 4. 初始化首帧和交互
 */
async function init() {
  applyBranding();

  try {
    const frameUrls = await discoverFrameUrls();

    if (frameUrls.length === 0) {
      frameText.textContent = "未找到示例图片，请检查 images 文件夹是否包含 0001.jpg 等文件。";
      return;
    }

    await preloadFrames(frameUrls);
    setupSlider();
    resizeCanvas();
    updateFrameText(0);
    scheduleRender();
  } catch (error) {
    console.error(error);
    frameText.textContent = "图片初始化失败，请检查文件路径配置是否正确。";
  }
}

// 屏幕尺寸变化时重新计算 Canvas 大小，保证手机竖屏也能正常展示。
window.addEventListener("resize", resizeCanvas);

// 页面加载完成后立即启动，保证用户一打开就能看到第一帧。
init();
