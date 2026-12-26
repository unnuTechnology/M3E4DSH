# M3E4DSH — Material 3 Expressive Theme for DeepSeek Harness

[![License](https://img.shields.io/github/license/unnuTechnology/M3E4DSH?style=flat-square&label=License)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/unnuTechnology/M3E4DSH?style=flat-square&label=Stars)](https://github.com/unnuTechnology/M3E4DSH/stargazers)

为 [DeepSeek Harness](https://github.com/deepseek-ai/DeepSeek-Harness)（DSH）Web 界面打造的完整 Material 3 Expressive（M3E）主题插件。基于 [@m3e/web](https://matraic.github.io/m3e/) 2.17.0、Material Symbols 与 Material Color Utilities（2025 规范）。

![M3E4DSH 主界面（浅色，Material Symbols 图标）](docs/shots/main-light.png)

## ✨ 特点

### 1. 全局图标：Material Symbols
- 内置 Material Symbols Rounded 矢量轮廓（离线由字体提取为 SVG path，`viewBox="0 -960 960 960"`），**不依赖外部字体 CDN，也没有 ligature 渲染错位问题**。
- DSH 的 204 个 sprite `<symbol>`（102 个字形 × regular/medium）全部替换为 Material Symbols；非 sprite 的内联按钮图标（发送、停止、权限盾牌、分栏、全屏、复制等）也按语义替换为 Material Symbols。
- 发送中（`data-sending` / spinner 态）自动还原宿主加载动画，不会出现静态箭头跟着旋转的问题。
- 图标方向通过几何断言校验（箭头尖端位置自动验证）。

### 2. M3E 组件与原生控件升级
- **设置页（「设置 → M3E 主题」）使用原生 M3E 组件**：
  - 分组开关使用 `<m3e-list variant="segmented">` + `<m3e-list-item>`（M3 Expressive 标志性的首尾大圆角分段列表）。
  - 十六进制种子色输入使用 `<m3e-text-field variant="outlined">`（浮动标签、内置校验、原生 `input`/`change` 事件）。
  - 调色板风格使用 `<m3e-dropdown>` + `<m3e-option>`（9 种调色板选项带色彩圆点前缀）。
  - 开关、分段按钮、按钮、图标按钮、`m3e-divider`、`m3e-shape` 均为 @m3e/web 组件。
- **原生 Switch 组件级替换**：宿主 `button[role="switch"]`（原生尺寸 36×20，不符合 M3 的 52×32 轨道规格）会被非破坏式替换为真正的 `<m3e-switch>` 组件（点击转发给原按钮走官方设置写入流程，带乐观状态保持与超时回滚，不闪跳；关闭主题立即还原）。
- **原生设置列表与下拉样式 M3E 化**（非破坏式 DOM 标记，不改 React 节点）：
  - 「通用设置」中的偏好行自动编组为 M3 分段 ListItem 圆角层级（首尾 24px 圆角、中间小圆角），右侧下拉选择器呈现为 M3 tonal pill Select。
  - 原生文本输入框呈现为 M3 filled TextField 几何（顶部大圆角、底部 active indicator 底线、focus 弹性过渡）。
- **下拉菜单与侧边栏**：菜单容器使用 `m3e-menu` 的 `surface-container` 实体色 + 大圆角 + 层级阴影（去掉毛玻璃模糊），菜单项 44px 高、`12px` 圆角，打开时带弹簧缩放动画；侧边栏导航与选中会话行使用 M3 pill 几何。

### 3. 模型思考与文本更新表现力
- **思考正文逐字弹簧动画**（通过官方 Slot `conversation.chat.reasoning.body` 以 priority `-20` 替换官方入口）：
  - 每个新到的字符伴随 **上浮（`translateY` 空间弹簧，带轻微过冲）+ 透明度渐显 + 模糊消散（`blur(5px) → 0`）**，缓动来自解析阻尼谐振子方程采样的 `linear(...)` 真实弹簧曲线。
  - 逐字动画由 **React 组件自身渲染 `<span>` 字符节点**（按绝对下标作 key，动画结束自然回到静止样式再并入普通文本），**完全不篡改宿主的 DOM/Text 节点**，不会触发 React `removeChild` 错误；稳态 DOM 只有最后几十个字的轻量 span。
  - 关闭「思考逐字动画」或关闭主题总开关时，立即回退到官方 Markdown Content Factory。
- **其他文本更新同步动画**：
  - 工具调用行的标题与摘要、模型正文 Markdown 的段落/列表在更新时应用 **上浮 + 透明度 + 模糊消散 + 弹簧缓动**（纯 `element.animate()` WAAPI，不改任何 DOM 结构）。
  - 折叠态的思考摘要使用仅模糊 + 透明度的柔和过渡（无垂直位移，绝不与上下行重叠）。
  - 内置视口感知（仅屏幕内元素播放）、防抖强度自适应、批量历史渲染限流，滚动页面或打开历史会话不会满屏乱闪。
  - 设置页内置 **「思考流式预览」** 卡片，可随时点播体验逐字动画。

  ![思考流式预览](docs/shots/thinking-preview.png)

### 4. 自然位置的 M3E 图形与形变
- **M3E 形状形变加载器 `<m3e-loading-indicator>`**：放在侧边栏/后台任务的忙碌 spinner 位置（原节点仅隐藏不删除）与思考正文顶部的状态胶囊内（预留独立 flex 空间，**不压字、不重叠**）。
- **`<m3e-shape>` 形状与形变预览**：设置页 Hero 的形状随种子色/调色板变化弹性形变；游乐场支持点击形变、连续自动形变与切换形状组（35 种官方 Material 形状名）。

### 5. Material 规范一致性（M3 Spec Compliance）
- **边框颜色**：卡片、分段列表项、文本字段/下拉非聚焦描边统一使用 `outline-variant`（`--md-sys-color-outline-variant`），不再误用高强调的 `outline`；聚焦态使用 `primary`。
- **容器内边距与菜单不溢出、页面零跳动**：菜单项不外加横向 margin，内边距统一放在 `[role="menu"]` 容器上，绝不使用可能命中 `body` 的 `:has()` 选择器（避免菜单挂载到 body 下时把 body 撑出 padding 引发滚动条与对话区跳动）；不给宿主菜单强加 transform/opacity 动画，保留原生锚点定位与开合过渡。
- **输入框按钮原生对齐**：不强行改写输入框内 `+`、权限、模型、发送按钮的原生宽高与基准位移，保持宿主 `align-items: center` 与原生行高；权限按钮内部的图标与箭头严格水平居中（中心差值 0px），移动端尺寸覆盖仅作用于 `button` 而不污染内部图标 `<span>`。
- **色彩角色**：色彩预览 chip 的文字色使用 `on-primary` 角色而非硬编码白色（深色模式下不会白字压浅底）；主按钮 hover 使用 `primary` 叠加 8% `on-primary` 的官方 state layer 混合色。
- **对齐与边距**：M3E 设置页取消内层多余 padding 与宽度上限，与宿主其他设置分区的内容列左右边缘严格对齐（统一 16px 垂直节奏）。
- **原生输入框覆盖**：原生 `<input>` 用可还原的内联 `!important` 覆盖边框、圆角与阴影，防止宿主更高优先级规则残留原生圆边/双重边框。
- **移动端适配**：390px 等小屏下页面宽度严格受容器约束（`width:100%; max-width:100%; min-width:0`），菜单最大宽度不超过视口，菜单项最小触控高度 48px；输入框辅助按钮在移动端提升至 36px。

### 6. 动态配色、字体与基础 M3E 特性
- **动态配色**：默认 `#6750A4` + Tonal Spot，Material Color Utilities（spec 2025）生成完整 `--md-sys-color-*` 并映射到 DSH `--dsw-*`；9 种调色板、3 档对比度、12 个预设种子色。
- **弹簧物理**：Expressive / Standard 两套 motion spring（`--md-sys-motion-spring-*`），尊重 `prefers-reduced-motion`。
- **Squircle 超椭圆圆角**与可配置焦点环。
- **字体本地内置**：Google Sans Flex + Noto Sans SC + Google Sans Code（125 个 woff2 子集），由 Host 同源路由 `/m3e4dsh/fonts/` 提供，零外部字体请求。
- **浅色 / 深色**自动跟随「设置 → 通用设置 → 外观」。

## 🚀 安装与构建

在 DSH Web 侧边栏 **插件** 页安装本目录，或使用 CLI：

```bash
dsh plugin --profile web add link:/absolute/path/to/M3E4DSH
```

开发构建：

```bash
pnpm install
pnpm run build        # 生成 Material Symbols 路径映射 + 打包 client.js（esbuild）
pnpm run build:icons  # 单独重新提取 Material Symbols 矢量路径（需 fontkit 与 vendor 字体）
pnpm run build:fonts  # 重新生成字体子集
pnpm run check        # 静态校验
```

> 如同时启用了其他 M3 主题（如 `dsh-web-m3e`），请停用它以避免 Token 图层互相覆盖。

## ⚙️ 设置与编程接口

打开 **设置 → M3E 主题**，或使用浏览器控制台 API：

```js
window.__M3E4DSH__.setSeedColor('#0061A4')       // 换种子色
window.__M3E4DSH__.setPaletteVariant('vibrant')  // 换调色板（9 种之一）
window.__M3E4DSH__.setContrast('high')           // standard | medium | high
window.__M3E4DSH__.setMotion('standard')         // expressive | standard
window.__M3E4DSH__.setThinkAnim(true)            // 思考/文本更新动画开关
window.__M3E4DSH__.setShapeMorph(true)           // M3E 形变加载器开关
window.__M3E4DSH__.setEnabled(true)              // 主题总开关（关闭恢复原生外观与图标）
window.__M3E4DSH__.reset()                       // 恢复默认
```

## 🖼️ 截图

| 浅色 | 深色 |
| --- | --- |
| ![浅色](docs/shots/main-light.png) | ![深色](docs/shots/main-dark.png) |
| ![M3E 设置页](docs/shots/settings-light.png) | ![General 分段列表](docs/shots/general-m3e.png) |

## 📄 许可与第三方声明

- 本项目代码以 [MIT](LICENSE) 协议发布，© 2026 MacrosMeng。
- `@m3e/web` 使用 MIT 协议。
- Material Symbols 图标轮廓基于 Google Material Symbols（Apache License 2.0，见 `assets/fonts/LICENSE-MaterialSymbols.txt`）。
- Google Sans Flex / Google Sans Code / Noto Sans SC 字体遵循 SIL Open Font License 1.1（见 `assets/fonts/FONT-LICENSES.txt` 与 `LICENSE-*.txt`）。
