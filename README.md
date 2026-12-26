# M3E4DSH — Material 3 Expressive Theme for DeepSeek Harness

[![License](https://img.shields.io/github/license/MacroMeng/M3E4DSH?style=flat-square&label=License)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/MacroMeng/M3E4DSH?style=flat-square&label=Stars)](https://github.com/MacroMeng/M3E4DSH/stargazers)

为 [DeepSeek Harness](https://github.com/deepseek-ai/DeepSeek-Harness)（DSH）Web 界面打造的完整 Material 3 Expressive（M3E）主题插件。基于 [@m3e/web](https://matraic.github.io/m3e/) 2.17.0 与 Material Color Utilities（2025 规范），把 DSH 的界面色彩、形状、动效和字体统一到 Material 3 Expressive 设计语言。

![M3E4DSH 主界面（浅色）](docs/shots/main-light.png)

## ✨ 特点

- **动态配色 · 默认紫 + Tonal Spot**：种子色 `#6750A4`，`tonal-spot` 调色板；所有 `--md-sys-color-*` 角色由 Material Color Utilities 的 `DynamicScheme`（spec 2025）生成，并映射到 DSH 的 `--dsw-*` Token。
- **9 种调色板风格**：Tonal Spot、Vibrant、Expressive、Fidelity、Content、Rainbow、Fruit Salad、Neutral、Monochrome；3 档对比度（Standard / Medium / High）。
- **可切换的种子色**：12 个预设色 + 原生取色器 + 十六进制输入 + 随机种子；也可以随时通过编程接口切换，后续换色无需改代码。
- **Expressive 形状**：M3 Expressive 形状库（`<m3e-shape>` 的 35 种形状）与可点击的形状形变预览；支持 Squircle 超椭圆圆角（`corner-shape: squircle`）。
- **弹簧物理动画**：Expressive / Standard 两套 M3 motion spring（`--md-sys-motion-spring-*` + 若干 `--m3e4dsh-ease-*` 辅助 Token）；按压回弹、对话框空间动画、控件状态过渡；尊重 `prefers-reduced-motion`。
- **M3E 组件**：`<m3e-button>`、`<m3e-switch>`、`<m3e-segmented-button>`、`<m3e-shape>`、`<m3e-icon>`、`<m3e-divider>` 等 @m3e/web 组件用于设置页与预览区。
- **字体完全内置**：Google Sans Flex（界面）+ Noto Sans SC（中文）+ Google Sans Code（代码），共 125 个 woff2 子集随包分发，由 Host 同源路由 `/m3e4dsh/fonts/` 提供，不请求任何外部字体服务。
- **完整设置页**：「设置 → M3E 主题」包含开关、种子色、调色板、对比度、动画方案、Squircle、加粗焦点环与形状/弹簧预览；所有设置实时生效并持久化到 `localStorage`。
- **浅色 / 深色** 自动跟随「设置 → 通用 → 外观」；切换即时重新生成对应 scheme。
- **可编程 API**：`window.__M3E4DSH__.setSeedColor('#0061A4')`、`setPaletteVariant('vibrant')` 等；可随时恢复默认值。

## 🚀 安装

在 DSH Web 的侧边栏 **插件** 页面安装本目录，或使用插件管理器 / CLI：

```bash
# 在 DSH 的 web 配置（profile）中安装并启用
dsh plugin --profile web add link:/absolute/path/to/M3E4DSH
# 然后在 Web 侧边栏的「插件」页启用 dsh-m3e4dsh（如未自动启用）
```

在源码目录开发时：

```bash
pnpm install
pnpm run build        # 生成 client.js（esbuild，约 1.1 MB）
pnpm run build:fonts  # 重新生成字体子集与 src/generated/fonts-css.js（需 node_modules 中的 @fontsource 包）
pnpm run check        # 静态校验 manifest / 文档 / 图标 / 产物
```

> 安装后若同时启用了其他 M3 主题（如 `dsh-web-m3e`），请停用它以避免 Token 图层互相覆盖。

## ⚙️ 设置

打开 **设置 → M3E 主题**：

| 设置 | 说明 |
| --- | --- |
| 启用 M3E 主题 | 关闭立即恢复 DSH 原生外观，无需卸载插件 |
| 种子颜色 | 12 个预设色、取色器、十六进制输入、随机种子 |
| 调色板风格 | 9 种 Material Color Utilities 调色板风格 |
| 对比度 | Standard / Medium / High |
| 动画方案 | Expressive（表现力弹簧） / Standard |
| Squircle 超椭圆圆角 | 在支持 `corner-shape` 的浏览器启用平滑超椭圆圆角 |
| 加粗焦点环 | 键盘焦点环加粗至 3px |

### 编程接口

```js
window.__M3E4DSH__.getSettings()              // 读取当前设置
window.__M3E4DSH__.setSeedColor('#0061A4')     // 换种子色
window.__M3E4DSH__.setPaletteVariant('vibrant') // 换调色板：tonal-spot | vibrant | expressive | fidelity | content | rainbow | fruit-salad | neutral | monochrome
window.__M3E4DSH__.setContrast('high')         // standard | medium | high
window.__M3E4DSH__.setMotion('standard')        // expressive | standard
window.__M3E4DSH__.setEnabled(true)             // 开 / 关
window.__M3E4DSH__.reset()                     // 恢复默认（#6750A4 + Tonal Spot）
window.__M3E4DSH__.subscribe((settings) => {})  // 订阅变化
```

也可通过 `localStorage` 键 `dsh-m3e4dsh.settings.v1` 持久化同一份设置；`window.__M3E4DSH__.presets` 提供 12 个预设种子色。

## 🧩 结构

```
index.js                  Host 半：同源字体路由（/m3e4dsh/fonts）
client.js                 构建产物：window.__ModuleLoader__.load 格式的浏览器 bundle
src/client.js             客户端入口：Theme Token 层 + 全局样式 + 设置分区的注册
src/color.js              动态取色、token 映射、settings 存储
src/styles.js             Expressive 全局样式 + 设置页样式
src/settings-ui.js        设置分区的 React 组件
src/locales.js            设置页文案（zh / en）
src/icons.js              M3E 图标注册（m3e4dsh-*）
scripts/build.mjs         esbuild → client.js 打包
scripts/build-fonts.mjs   字体子集 → assets/fonts + font-manifest.js
scripts/check.mjs         静态校验
docs/DETAIL.md / .zh.md   插件详情页（引用 preview.svg）
```

## 🖼️ 截图

| 浅色 | 深色 |
| --- | --- |
| ![浅色](docs/shots/main-light.png) | ![深色](docs/shots/main-dark.png) |
| ![设置浅色](docs/shots/settings-light.png) | ![设置深色](docs/shots/settings-dark.png) |

## 📄 许可

[MIT](LICENSE) © 2026 MacrosMeng
