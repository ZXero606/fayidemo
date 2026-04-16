# H5 逐帧图片滑动演示

这是一个纯原生的移动端 H5 小项目。
打开 `index.html` 后，就可以用底部滑动条控制图片逐帧切换，效果类似定格动画。

## 如何打开

1. 保持项目文件结构不变。
2. 直接双击 `index.html`，或者用浏览器打开它。
3. 页面加载完成后会先显示第一帧。

## 如何替换图片

1. 打开 `images` 文件夹。
2. 把你的图片按顺序命名成：
   - `0001.jpg`
   - `0002.jpg`
   - `0003.jpg`
   - ...
3. 图片后缀如果不是 `jpg`，请去 `main.js` 里修改 `CONFIG.imageExt`。
4. 图片文件夹如果不是 `images`，请去 `main.js` 里修改 `CONFIG.imagePath`。

提示：
- 图片名称必须连续。
- 页面会从 `0001` 开始自动检测，遇到第一张不存在的图片就停止。

## 如何修改公司 Logo 和名称

打开 `main.js`，修改最上方的 `CONFIG`：

```js
const CONFIG = {
  companyName: "你的公司名称",
  logoPath: "./assets/logo.png"
};
```

- `companyName`：控制顶部显示的公司名字
- `logoPath`：控制顶部显示的 Logo 图片路径

如果你要替换 Logo：

1. 把新 Logo 放进 `assets` 文件夹。
2. 修改 `logoPath` 指向新的文件名。

## 如何修改每张图片的注释

打开 `main.js`，找到 `CONFIG.frameTexts`：

```js
frameTexts: [
  "第 1 帧说明",
  "第 2 帧说明",
  "第 3 帧说明"
]
```

- 数组里的第 1 条文字，对应第 1 张图片
- 数组里的第 2 条文字，对应第 2 张图片
- 依次类推

建议：
- 图片有多少张，`frameTexts` 就写多少条
- 这样底部说明会和滑动到的图片同步变化

## 项目文件说明

- `index.html`：页面结构
- `style.css`：页面样式
- `main.js`：配置、图片预加载、Canvas 绘制、滑动条控制
- `images/`：示例逐帧图片
- `assets/`：示例 Logo
