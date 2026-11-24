# 任务指令：构建「HYPERFLIP 手稿彩蛋」全屏交互式静态网页

请基于工作区 `!hyperpilf!/` 目录下的内容（文案见 `!hyperpilf!/hyperpilf.md`，结构化数据见 `!hyperpilf!/annotated/hyperpilf-elements.json`，17 张原稿局部切片见 `!hyperpilf!/annotated/crops/01.png` 至 `17.png`，完整旋转后底图见 `!hyperpilf!/annotated/hyperpilf-rotated.jpg`），开发一个单文件（或内联资源、零外部构建依赖）的静态交互页面：输出路径为 `!hyperpilf!/index.html`（注意正确引用 `annotated/crops/01.png` ~ `17.png` 与 `annotated/hyperpilf-rotated.jpg` 的相对路径）。

---

## 一、 核心美术风格（Japanese Hyperflip Compilation / 蓝白双色工程 HUD 风）

整体视觉严格对标日系同人电音专辑封面《FASTFUSION - JAPANESE HYPERFLIP COMPILATION [OVER 200BPM]》：

1. **严格双色高纯度色板（Duotone Palette）**：
   - **主背景色（电光蓝）**：`#007EF8`（局部深蓝层次可用 `#0058C4`）
   - **主前景色 / 色块底色（冰川灰白）**：`#E6EEF6` 与纯白 `#FFFFFF`
   - **描边与网格线**：`1px solid #E6EEF6`（在蓝底上）或 `1px solid #007EF8`（在冰白底上）
   - **严禁**使用五颜六色的彩虹标注框，全站保持极度克制、锋利的蓝白双色视觉语言。

2. **字体与排版气质（Swiss Grid × Y2K Audio HUD）**：
   - **大标题字体**：极粗、大字重、微斜切（`font-style: italic` 或 `transform: skewX(-10deg)`）、紧凑字距的无衬线体（如 `'Impact', 'Arial Black', 'Inter', system-ui`），数字与技术参数使用等宽字体（`'JetBrains Mono', 'Consolas', ui-monospace, monospace`）。
   - **装饰细节**：直角取景框 `┌ ┐ └ ┘`、1px 极细分割线、45° 斜线纹理块（CSS `repeating-linear-gradient`）、音频采样率铭牌（`Sampling Rate [44.1kHz] / 24-bit Integer / [OVER 200BPM]`）、底部装饰条形码、矢量小徽章（`DARIACORE NEVER DIE`、`HYPERFLIP`、`MASHUP`）。

3. **铺满全屏（Full-Viewport `100vw × 100vh`）**：
   - 桌面端锁定 `100vw × 100vh`（`overflow: hidden`），无需滚动即可完整呈现整张海报式交互工作台。

---

## 二、 首屏版面架构（只保留核心图形，其余靠交互触发）

首屏分为 **顶部巨型天头**、**左侧冰白声波轨道栏**、**中央主视觉画布（含高精 SVG 重绘标志与隐蔽 HUD 触发器）** 四大部分：

### 1. 顶部巨型天头（Top Header Banner）
- 蓝底冰白字，横跨顶部的超粗斜体巨型字：
  `HYPERFLIP // MARK IT DOWN`
- 左下方紧贴技术副标题：
  `HAND-DRAWN MARKDOWN ENGINE / DARIACORE COMPILATION [OVER 200BPM] / 17 HIDDEN TRACKS`
- 右上方放置两个仿参考图的效果器方框（直角框 `┌ ┐`）：
  - 左框：`[ COMPRESSION / CW: ERR ]`（点击触发 **#12 摩斯电码 SOS**）
  - 右框：`[ DISTORTION / BIG BROTHER ]`，内部用高精 SVG 画出原手稿右上角那两只偷看的**手绘眼睛**（点击触发 **#16 右上角死角的眼睛 + Big Brother is looking AT U!**）

### 2. 左侧冰白声波列表栏（Left Waveform & Tracklist Sidebar）
- 宽度约 `280px ~ 320px`，背景为冰川灰白 `#E6EEF6`，文字与线条为电光蓝 `#007EF8`。
- **上半部（声波 + 17 轨列表）**：
  - 左侧边缘有一条纵向电光蓝高频音频波形图（SVG 绘制，悬停或激活某彩蛋时波形动态跳动）。
  - 右侧紧挨波形列出 **01 — 17 号彩蛋曲目单（Tracklist）**，显示编号 `01`~`17`、简短标题与分区缩写标签（`[MD]` / `[DARIA]` / `[STEM]` / `[CLI]` / `[TRAP]`），顶部显示解锁进度 `UNLOCKED: X / 17`。
  - **双向联动**：鼠标悬停左侧列表某一项时，中央画布对应的 SVG 热区同步高亮发光；反之悬停画布热区时，左侧列表对应项也高亮并滚动到位。
- **下半部（矢量印章区）**：
  - 仿参考图左下角，用纯白/电光蓝绘制 3~4 枚紧凑的街头/电音感矢量徽章（`DARIACORE NEVER DIE`、`HYPERFLIP`、回收符号 `MASHUP`、以及斜线阴影块）。

### 3. 中央主视觉画布（Center Stage：高精 SVG 重绘 + 极简外围锚点）
中央背景为电光蓝 `#007EF8`，衬有大跨度的白色心电/声波折线（Waveform）与右下角透视网格。画面上**直接可见**的核心手绘重绘元素只有以下几处，全部用**高精度 SVG 矢量路径**还原原手稿的神韵：

1. **左上角与左下角的 `'''MARK it DOWN!` 闭合代码块（对应 #01）**：
   - 在中央 `HYPERFLIP` 标志的**左上角**直接显示手写感矢量字：
     `'''MARK it DOWN!`
   - 在中央 `HYPERFLIP` 标志的**左下角**直接显示闭合的三个单引号：
     `'''`
   - 两者用极细虚线或括号呼应，悬停时整体发光，点击触发 **#01**。

2. **正中央巨型 `~~HYPERFLIP~~ & Dariacore!!!!!` 复合矢量标志（核心 C 位）**：
   - 用锋利且保留手绘结构特征的 SVG 完整重绘中央大字，并将以下彩蛋作为**独立可交互的 SVG 子图层/热区**嵌在标志的不同笔画上：
     - **#05（核心 C 位）**：上方 `Dariacore!!!!!!` 与 `HYPERFLIP` 整体字形主干（`h-y-p-E-Я-f-l-i-p`）。
     - **#02（删除线语法）**：左右两端的双波浪号 `~~` 以及直接横穿整个 `HYPERFLIP` 的那条粗实线。
     - **#09（AP 物理惨案）**：从字母 `P` 的底部竖线延伸出来的 `= mgh` 小字锚点。
     - **#10（玩具反斗城）**：正中央那个醒目的反写字母 `Я` 及下方小箭头 `↓`。
     - **#11（微积分乱入）**：代替字母 `f` 的双积分号 `∫∫`、旁边的 `calculus` 与代替 `l` 的 `|solate`。
     - **#12（无线电暗号）**：字母 `i` 头顶充当像素点的方框 `[303 / 110111]`、顶上的 `... --- ...` 与右侧的 `Pixel`。

3. **围绕中央标志的极简 HUD 声波触发节点（收纳其余彩蛋，不直接铺满文字）**：
   - 其余不在中央大字上的彩蛋，不要把整段手写长句直接糊在画布上，而是转化为画布四周声波线上的**精巧技术节点 / 极简暗号标签**（悬停时浮现预览光晕，点击展开完整原稿与解析）：
     - 右上声波节点 `[CLOUD?]` → **#06 `CloudSound? SoundCloud? CloudMusic?`**
     - 中右引用节点 `[> HYPERFLIP]` → **#03 `> 「HYPERFLIP」我的互联网生活不可能这么多彩！`**
     - 中右故障节点 `[DESTORY?]` → **#07 `the power come from INTERNET, and it will destory ITSELF......?`**
     - 右下加粗节点 `[**Maybe**]` → **#04 `**Maybe**...... but who is May?`**
     - 右下平行四边形警报框 `[🚨 CALL 911!]` → **#08 `The First therom of hyperflip ↓ First Car Crush / then 条子来啦！`**
     - 左下终端命令条（紧凑单行 HUD） → 包含 3 个分段触发点：
       - `[E:\FolderForCodingAgent\ >]` → **#13 `python hyperflip.py`**
       - `[claude code > BAN]` → **#14 `Your account has been ban / FakE rea1iTy!`**
       - `[> ip a : 1.1.1.1]` → **#15 `oh is cloudflare!`**

4. **正底部直接显示的翻转陷阱文字（对应 #17，含全屏翻转 + 鼠标反转机制）**：
   - 在画布正底部直接显示：
     `Do not flip this page horizontally →`
   - 它的正上方隐约带有倒置排版的半透明文字：`Why? / huh? / Why you do this? / R U boring? Nothing happen.`
   - **重点交互（必须完整实现）**：
     - 当用户点击 `Do not flip this page horizontally →`（或在 #17 详情里点击翻转）时：
     - **画面 180° 翻转**：整个页面根容器执行平滑但干脆的 `transform: rotate(180deg)` 翻转动画，此时原本倒写的四连嘲讽 `Why you do this? R U boring? Nothing happen.` 变成正立且高亮放大！
     - **鼠标操作同步反转（Inverted Mouse Control）**：
       - 进入翻转状态后，隐藏系统原生鼠标指针（`cursor: none`），启用一个自定义的蓝白十字准星/箭头 SVG 光标；
       - 当真实鼠标在屏幕 `(clientX, clientY)` 移动时，自定义光标渲染在反转坐标 `(window.innerWidth - clientX, window.innerHeight - clientY)` 处（即鼠标往左移，光标往右走；鼠标往上移，光标往下走！）；
       - 同时拦截全局点击与悬停事件，按反转后的坐标 `(window.innerWidth - clientX, window.innerHeight - clientY)` 触发对应元素的 hover 与 click（或通过事件代理映射），让用户真实体验“连鼠标操作都彻底颠倒”的物理嘲讽感！
       - 提供明显的恢复方式：再次点击该文字、点击顶部/底部的 `[ RESTORE ORIENTATION / ESC ]` 按钮，或按键盘 `Esc` 键即可恢复正常视角与正常鼠标控制。

---

## 三、 热区悬停发光与点击显露原稿弹窗（Inspector HUD）

1. **画面热区悬停发光（Hover Glow）**：
   - 默认状态下，中央 SVG 的各个子部件与周围 HUD 节点都融在蓝白画面中，没有杂乱边框。
   - 当鼠标移入某个可点击热区时：
     - 该 SVG 部件或节点立即亮起纯白高光（`filter: drop-shadow(0 0 10px #FFFFFF)`），四周浮现动态收缩对焦的直角准星框 `┌ ┐ └ ┘` 与编号角标（如 `TRACK #09`）。

2. **点击显露原稿（Inspector Drawer / Modal）**：
   - 点击任一热区或左侧列表项后，在画面右侧（或浮动层）滑出一个 **高颜值蓝白工程检视面板（Blueprint Inspector Card）**，包含：
     - **顶部栏**：编号（`#01`~`#17`）、所属分区标签、彩蛋标题、关闭按钮 `[X]`。
     - **手绘原稿切片视窗**：加载对应的 `!hyperpilf!/annotated/crops/01.png` ~ `17.png`。
       - 提供一个 **`[ BLUEPRINT FILTER / ORIGINAL PHOTO ]` 切换开关**：默认用 CSS/SVG 滤镜将切片呈现为契合主题的“蓝白工程蓝图风”，点击开关或悬停时立刻显露**真实的方格纸手写原照片切片**！并支持点击放大查看完整底图 `!hyperpilf!/annotated/hyperpilf-rotated.jpg` 中的对应位置。
     - **手稿原文还原（RAW SOURCE）**：用等宽代码块展示 `original_text`。
     - **深度解析（ANALYSIS）**：展示 `analysis` 详细背景解析。
     - **弹窗吐槽文案（POPUP COPY）**：高亮展示 `popup` 文案。
     - **底部切歌式导航**：`[ ◀ PREV TRACK ]` / `[ NEXT TRACK ▶ ]`（同样支持键盘左右方向键切换）。

---

## 四、 17 个彩蛋完整数据清单（必须全部内置，零遗漏）

请将 `!hyperpilf!/annotated/hyperpilf-elements.json` 中的全部 17 个元素完整内联到页面的 JS 数据对象中（图片路径相对于 `!hyperpilf!/index.html` 为 `annotated/crops/01.png` ~ `annotated/crops/17.png`，底图为 `annotated/hyperpilf-rotated.jpg`）：

1. **#01** | 第一区：全局框架与「人肉 Markdown 引擎」 | `'''MARK it DOWN! 与左侧闭合的 '''` | `annotated/crops/01.png`
2. **#02** | 第一区：全局框架与「人肉 Markdown 引擎」 | `~~ + 贯穿中间的横线 + ~~` | `annotated/crops/02.png`
3. **#03** | 第一区：全局框架与「人肉 Markdown 引擎」 | `>「HYPERFLIP」我的互联网生活不可能这么多彩！` | `annotated/crops/03.png`
4. **#04** | 第一区：全局框架与「人肉 Markdown 引擎」 | `**Maybe**...... but who is May?` | `annotated/crops/04.png`
5. **#05** | 第二区：Dariacore / Hyperflip 电音亚文化圈 | `中央巨型涂鸦 HYPERFLIP & Dariacore!!!!!` | `annotated/crops/05.png`
6. **#06** | 第二区：Dariacore / Hyperflip 电音亚文化圈 | `CloudSound? SoundCloud? CloudMusic?` | `annotated/crops/06.png`
7. **#07** | 第二区：Dariacore / Hyperflip 电音亚文化圈 | `the power come from INTERNET, and it will destory ITSelf ...... ?` | `annotated/crops/07.png`
8. **#08** | 第二区：Dariacore / Hyperflip 电音亚文化圈 | `The First therom of hyperflip ↓ + 平行四边形框` | `annotated/crops/08.png`
9. **#09** | 第三区：理科做题家与硬核无线电暗号 | `P = mgh? You get 1 score in AP Physics One?` | `annotated/crops/09.png`
10. **#10** | 第三区：理科做题家与硬核无线电暗号 | `反写的 Я 与 ↓ 呃… 玩具反斗城？` | `annotated/crops/10.png`
11. **#11** | 第三区：理科做题家与硬核无线电暗号 | `calculus + ∫∫ + |solate` | `annotated/crops/11.png`
12. **#12** | 第三区：理科做题家与硬核无线电暗号 | `... --- ... + cw decoder: ERR + [303 / 1110111] + Pixel` | `annotated/crops/12.png`
13. **#13** | 第四区：程序员与 Claude 封号血泪史 | `E:\FolderForCodingAgent\ > python hyperflip.py` | `annotated/crops/13.png`
14. **#14** | 第四区：程序员与 Claude 封号血泪史 | `claude code > : Your account has been ban 三连破防` | `annotated/crops/14.png`
15. **#15** | 第四区：程序员与 Claude 封号血泪史 | `> ip a 与 > 1.1.1.1 ohis cloudflare!` | `annotated/crops/15.png`
16. **#16** | 第五区：打破第四面墙的互动陷阱 | `右上角死角的眼睛 + 倒写 Big Brother is looking AT U!` | `annotated/crops/16.png`
17. **#17** | 第五区：打破第四面墙的互动陷阱 | `Do not flip this page horizontally → 与倒置四连嘲讽` | `annotated/crops/17.png`

---

## 五、 验收标准（Acceptance Criteria）

1. **第一眼专辑封面感**：打开页面即是高饱和电光蓝 `#007EF8` + 冰川灰白 `#E6EEF6` 的全屏海报式构图，绝无滚动条和廉价彩虹框。
2. **中央高精 SVG 细节还原**：中央 `~~HYPERFLIP~~` 的反写 `Я`、双积分号 `∫∫`、`|solate`、`P=mgh`、`303/110111` 像素点、左上 `'''MARK it DOWN!` 与左下 `'''` 均以精细的 SVG 路径绘制并支持分块独立发光与点击。
3. **双向高亮与原稿检视**：左侧声波列表与画布热区悬停双向同步发光；点击任一彩蛋可查看 `annotated/crops/01.png`~`17.png` 原稿切片（支持蓝图滤镜与真实原图一键切换）。
4. **#17 翻转与鼠标反转**：底部直接展示 `Do not flip this page horizontally →`，点击后不仅画面翻转 180° 并高亮倒置嘲讽文字，而且鼠标指针移动方向与点击坐标也真实反转，按 `Esc` 或点击恢复按钮可还原。