# HYPERFLIP 手稿 · 17 个彩蛋标注说明

> 面向人 + LLM 的机器可读版本。结构化数据见同目录 `hyperpilf-elements.json`；交互版见 `hyperpilf-标注.html`。

## 一、坐标系

- **旋转后画面（正常阅读视角）**：`1023 x 770`，线圈在顶部。所有 bbox_rotated 都基于这个坐标系。
- **原始照片**：`770 x 1023`（手机拍下的横置样子）。bbox_original 是同一元素换算回去的结果。
- 变换（原始 -> 旋转后）：`x_rot = y_orig`，`y_rot = 769 - x_orig`，即 `PIL.Image.rotate(90, expand=True)`。
- 矩形换算（旋转后 -> 原始）：`x1o = 769 - y2r` / `y1o = x1r` / `x2o = 769 - y1r` / `y2o = x2r`。

## 二、17 个元素总表

| # | 颜色 | 分区 | 方位 | 标题 | bbox (旋转后 x1,y1,x2,y2) |
|---|------|------|------|------|---------------------------|
| 1 | `#D62B4D` | 全局框架与「人肉 Markdown 引擎」 | 顶部左起（闭合符号在左侧中部） | '''MARK it DOWN! 与左侧闭合的 ''' | 78, 160, 278, 442 |
| 2 | `#D64D2B` | 全局框架与「人肉 Markdown 引擎」 | 正中央横跨 | ~~ + 贯穿中间的横线 + ~~ | 70, 246, 644, 294 |
| 3 | `#C47A17` | 全局框架与「人肉 Markdown 引擎」 | 中部偏右 | >「HYPERFLIP」我的互联网生活不可能这么多彩！ | 534, 292, 984, 356 |
| 4 | `#8A7A14` | 全局框架与「人肉 Markdown 引擎」 | 中下部偏右 | **Maybe**...... but who is May? | 566, 428, 896, 482 |
| 5 | `#6E8C15` | Dariacore / Hyperflip 电音亚文化圈 | 正中央（C 位） | 中央巨型涂鸦 HYPERFLIP & Dariacore!!!!! | 120, 196, 580, 356 |
| 6 | `#5CA51C` | Dariacore / Hyperflip 电音亚文化圈 | 右上侧 | CloudSound? SoundCloud? CloudMusic? | 632, 156, 762, 270 |
| 7 | `#2FA51C` | Dariacore / Hyperflip 电音亚文化圈 | 中部偏右 | the power come from INTERNET, and it will destory ITSelf ...... ? | 582, 344, 922, 440 |
| 8 | `#1FA53A` | Dariacore / Hyperflip 电音亚文化圈 | 右下侧 | The First therom of hyperflip ↓ + 平行四边形框 | 602, 440, 930, 598 |
| 9 | `#1FA56B` | 理科做题家与硬核无线电暗号 | 中部偏左 | P = mgh? You get 1 score in AP Physics One? | 190, 302, 340, 432 |
| 10 | `#1FB3AE` | 理科做题家与硬核无线电暗号 | 正中偏左 | 反写的 Я 与 ↓ 呃… 玩具反斗城？ | 332, 246, 436, 380 |
| 11 | `#2BABD6` | 理科做题家与硬核无线电暗号 | 正中央 | calculus + ∫∫ + \|solate | 348, 192, 556, 320 |
| 12 | `#2B72D6` | 理科做题家与硬核无线电暗号 | 中上部偏右 | ... --- ... + cw decoder: ERR + [303 / 1110111] + Pixel | 424, 136, 584, 272 |
| 13 | `#2B39D6` | 程序员与 Claude 封号血泪史 | 左下侧 | E:\FolderForCodingAgent\ > python hyperflip.py | 66, 476, 546, 532 |
| 14 | `#562BD6` | 程序员与 Claude 封号血泪史 | 左下侧 | claude code > : Your account has been ban 三连破防 | 200, 500, 806, 600 |
| 15 | `#8F2BD6` | 程序员与 Claude 封号血泪史 | 左下部底端 | > ip a 与 > 1.1.1.1 ohis cloudflare! | 310, 594, 600, 664 |
| 16 | `#C82BD6` | 打破第四面墙的互动陷阱 | 右上角 | 右上角死角的眼睛 + 倒写 Big Brother is looking AT U! | 846, 112, 962, 246 |
| 17 | `#D62B9D` | 打破第四面墙的互动陷阱 | 正底部 | Do not flip this page horizontally → 与倒置四连嘲讽 | 420, 574, 844, 686 |

## 三、逐个元素

### 01 · '''MARK it DOWN! 与左侧闭合的 '''

- **颜色**：`#D62B4D` | **分区**：全局框架与「人肉 Markdown 引擎」 | **方位**：顶部左起（闭合符号在左侧中部）
- **bbox（旋转后）**：x 78-278, y 160-442，尺寸 200 x 282
- **bbox（原始照片）**：x 327-609, y 78-278
- **放大切片**：`crops/01.png`
- **原文**：

~~~
'''MARK : DOWN!
~~~

- **元素解析**：用代码块符号 ''' 包裹上半页，同时玩了 Markdown（标记语言）和 Mark it down（把它记下来）的双关。它揭示了整页纸的终极秘密——这页纸其实是一个手绘版 Markdown 实时渲染器。
- **网页弹窗文案**：[语法彩蛋] '''MARK it DOWN! —— 欢迎来到人类史上首个「手绘纸质版 Markdown 实时渲染引擎」。整页笔记同时保留了 Markdown 的源码符号与渲染后的物理视觉效果。

### 02 · ~~ + 贯穿中间的横线 + ~~

- **颜色**：`#D64D2B` | **分区**：全局框架与「人肉 Markdown 引擎」 | **方位**：正中央横跨
- **bbox（旋转后）**：x 70-644, y 246-294，尺寸 574 x 48
- **bbox（原始照片）**：x 475-523, y 70-644
- **放大切片**：`crops/02.png`
- **原文**：

~~~
~~HYPERFLIP~~
~~~

- **元素解析**：HYPERFLIP 前后各有两个波浪号 ~~，中间一条实线直接穿透所有字母——这是 Markdown 删除线语法（~~删除线~~）的物理实现。
- **网页弹窗文案**：[语法彩蛋] ~~HYPERFLIP~~ —— 别人写 Markdown 靠编辑器渲染，我写 Markdown 靠手绘物理拉线。前后双波浪号配手绘贯穿线，硬核还原删除线语法。

### 03 · >「HYPERFLIP」我的互联网生活不可能这么多彩！

- **颜色**：`#C47A17` | **分区**：全局框架与「人肉 Markdown 引擎」 | **方位**：中部偏右
- **bbox（旋转后）**：x 534-984, y 292-356，尺寸 450 x 64
- **bbox（原始照片）**：x 413-477, y 534-984
- **放大切片**：`crops/03.png`
- **原文**：

~~~
又称《你只是想当小众亚比男》
> 「HYPERFLIP」我的互联网生活不可能这么多彩！
~~~

- **元素解析**：开头的 > 是 Markdown 的引用块（Blockquote）语法；正文恶搞了经典轻小说《我的妹妹哪有这么可爱！》的句式；上方小字「又称《你只是想当小众亚比男》」则是对亚文化（亚比）圈子的自嘲。
- **网页弹窗文案**：[轻小说/语法彩蛋] Markdown 引用块（>）+ 经典「俺妹体」轻小说标题恶搞。上方附赠灵魂发问：「你今天又想搞什么亚比吗？」

### 04 · **Maybe**...... but who is May?

- **颜色**：`#8A7A14` | **分区**：全局框架与「人肉 Markdown 引擎」 | **方位**：中下部偏右
- **bbox（旋转后）**：x 566-896, y 428-482，尺寸 330 x 54
- **bbox（原始照片）**：x 287-341, y 566-896
- **放大切片**：`crops/04.png`
- **原文**：

~~~
**Maybe**…… but who is May?
~~~

- **元素解析**：前后加了 Markdown 的加粗语法 **，而且为了还原渲染效果，作者真的用笔把 Maybe 五个字母反复描黑加粗了！后半句则是把 Maybe 拆成「May be」的英文谐音冷笑话。
- **网页弹窗文案**：[冷笑话/语法彩蛋] 注意看，**Maybe** 不仅带了 Markdown 加粗星号，连字迹都被人肉描粗了！至于「Who is May?」——建议去问问六月（June）。

### 05 · 中央巨型涂鸦 HYPERFLIP & Dariacore!!!!!

- **颜色**：`#6E8C15` | **分区**：Dariacore / Hyperflip 电音亚文化圈 | **方位**：正中央（C 位）
- **bbox（旋转后）**：x 120-580, y 196-356，尺寸 460 x 160
- **bbox（原始照片）**：x 413-573, y 120-580
- **放大切片**：`crops/05.png`
- **原文**：

~~~
Dariacore!!!!!!
HYPERFLIP
~~~

- **元素解析**：整页纸的绝对 C 位。Dariacore 是由 Jane Remover（化名 leroy）开创的高速、混乱采样的互联网电子乐微流派，后演化出 Hyperflip。
- **网页弹窗文案**：[核心C位] Dariacore / Hyperflip —— 诞生于互联网深处的高速解构主义电子乐微流派，也是这页摸鱼手稿的精神图腾。

### 06 · CloudSound? SoundCloud? CloudMusic?

- **颜色**：`#5CA51C` | **分区**：Dariacore / Hyperflip 电音亚文化圈 | **方位**：右上侧
- **bbox（旋转后）**：x 632-762, y 156-270，尺寸 130 x 114
- **bbox（原始照片）**：x 499-613, y 632-762
- **放大切片**：`crops/06.png`
- **原文**：

~~~
CloudSound?
SoundCloud?
CloudMusic?
~~~

- **元素解析**：因为 Dariacore/Hyperflip 都在 SoundCloud（声云）上发布，而国内常在网易云音乐（CloudMusic）听搬运，写到这里大脑突然宕机，分不清到底叫 CloudSound 还是 SoundCloud。
- **网页弹窗文案**：[大脑宕机现场] 当你同时混迹 SoundCloud 和网易云音乐（CloudMusic），摸鱼写字时就会触发这种排列组合式的失忆症。

### 07 · the power come from INTERNET, and it will destory ITSelf ...... ?

- **颜色**：`#2FA51C` | **分区**：Dariacore / Hyperflip 电音亚文化圈 | **方位**：中部偏右
- **bbox（旋转后）**：x 582-922, y 344-440，尺寸 340 x 96
- **bbox（原始照片）**：x 329-425, y 582-922
- **放大切片**：`crops/07.png`
- **原文**：

~~~
the power come from INTERNET,
and it will destory ITSelf ...... ?
~~~

- **元素解析**：关于互联网亚文化「生于网络、终将自我解构毁灭」的中二哲学思考——但因为把 destroy 拼成了全球程序员最高频错字 destory，严肃感瞬间破功。
- **网页弹窗文案**：[拼写彩蛋] 本来是一句极具赛博朋克感的互联网哲学名言，直到你发现 destroy 被拼成了祖传的 destory（故事感拉满）。

### 08 · The First therom of hyperflip ↓ + 平行四边形框

- **颜色**：`#1FA53A` | **分区**：Dariacore / Hyperflip 电音亚文化圈 | **方位**：右下侧
- **bbox（旋转后）**：x 602-930, y 440-598，尺寸 328 x 158
- **bbox（原始照片）**：x 171-329, y 602-930
- **放大切片**：`crops/08.png`
- **原文**：

~~~
The First therom of hyperflip ↓
First Car Crush
then 🚨 条子来啦！ call 911！
~~~

- **元素解析**：致敬 Hyperflip 圈子最著名的圣经级采样梗「Car Crash and Siren（撞车与警笛声）」。作者不仅把 theorem 写成了 therom、Car Crash 写成了 Car Crush，还亲手画了一个极其抽象、神似汉字「撞」的发光警灯（🚨），配上一句美式译制片腔调的「条子来啦！」。
- **网页弹窗文案**：[圈内圣经梗] 致敬 Hyperflip 标志性采样「Car Crash & Siren」！注：then 后面那个酷似走之底汉字的不明物体，其实是作者灵魂手绘的发光警灯 🚨。

### 09 · P = mgh? You get 1 score in AP Physics One?

- **颜色**：`#1FA56B` | **分区**：理科做题家与硬核无线电暗号 | **方位**：中部偏左
- **bbox（旋转后）**：x 190-340, y 302-432，尺寸 150 x 130
- **bbox（原始照片）**：x 337-467, y 190-340
- **放大切片**：`crops/09.png`
- **原文**：

~~~
= mgh
P = mgh?
You get 1 score
in AP Physics One?
~~~

- **元素解析**：借着 HYPERFLIP 的字母 P 强行接了个重力势能公式 = mgh，随后自己吐槽自己：重力势能明明是 U=mgh 或 Ep=mgh，写成 P=mgh 属于是在 AP 物理 1 考试里喜提 1 分（最低分大保底）的水平。
- **网页弹窗文案**：[AP物理惨案] 强行借用字母 P 凑了个重力势能公式 P=mgh，然后开启自我嘲讽：势能用 P 表示，AP Physics 1 喜提 1 分大保底！

### 10 · 反写的 Я 与 ↓ 呃… 玩具反斗城？

- **颜色**：`#1FB3AE` | **分区**：理科做题家与硬核无线电暗号 | **方位**：正中偏左
- **bbox（旋转后）**：x 332-436, y 246-380，尺寸 104 x 134
- **bbox（原始照片）**：x 389-523, y 332-436
- **放大切片**：`crops/10.png`
- **原文**：

~~~
Я
↓
呃……
玩具反斗城？
~~~

- **元素解析**：本来想呼应 FLIP（翻转）把字母 R 反过来写成 Я，结果写完发现完美撞脸经典玩具品牌玩具反斗城（Toys "R" Us）Logo 里那个标志性的反写 Я。
- **网页弹窗文案**：[童年乱入] 本想耍帅写个翻转的 R（Я）来呼应 Flip，写完定睛一看：坏了，成玩具反斗城（Toys "R" Us）形象大使了。

### 11 · calculus + ∫∫ + |solate

- **颜色**：`#2BABD6` | **分区**：理科做题家与硬核无线电暗号 | **方位**：正中央
- **bbox（旋转后）**：x 348-556, y 192-320，尺寸 208 x 128
- **bbox（原始照片）**：x 449-577, y 348-556
- **放大切片**：`crops/11.png`
- **原文**：

~~~
∫∫  calculus
| solate
~~~

- **元素解析**：把 HYPERFLIP 里的 f 替换成了微积分积分号 ∫∫，把 l 替换成了绝对值／竖线符号 |，并顺手拼出 |solate（隔离变量）。
- **网页弹窗文案**：[微积分乱入] 当微积分深入骨髓，看任何带弯钩的字母都像积分号 ∫，看任何竖线都想求绝对值并 isolate（分离变量）。

### 12 · ... --- ... + cw decoder: ERR + [303 / 1110111] + Pixel

- **颜色**：`#2B72D6` | **分区**：理科做题家与硬核无线电暗号 | **方位**：中上部偏右
- **bbox（旋转后）**：x 424-584, y 136-272，尺寸 160 x 136
- **bbox（原始照片）**：x 497-633, y 424-584
- **放大切片**：`crops/12.png`
- **原文**：

~~~
... --- ...
CW decoder: ERR
┌ 303 ─────┐
│ 110111   │
└──────────┘
Pixel
~~~

- **元素解析**：方框顶上的三点、三划、三点（... --- ...）是标准的 SOS 摩斯电码；CW（Continuous Wave，等幅电报）是业余无线电圈（Ham）对摩斯电码通信的专业称呼。因为下面的方框（充当字母 i 的像素点 Pixel）里塞了不明所以的 303 和二进制 1110111，解码器直接报错 ERR。
- **网页弹窗文案**：[无线电硬核彩蛋] 顶上是标准的摩斯电码 SOS（... --- ...），CW 是业余无线电中「等幅电报」的缩写。至于为什么解码报错 ERR？因为底下塞的是二进制 1110111！

### 13 · E:\FolderForCodingAgent\ > python hyperflip.py

- **颜色**：`#2B39D6` | **分区**：程序员与 Claude 封号血泪史 | **方位**：左下侧
- **bbox（旋转后）**：x 66-546, y 476-532，尺寸 480 x 56
- **bbox（原始照片）**：x 237-293, y 66-546
- **放大切片**：`crops/13.png`
- **原文**：

~~~
E:\FolderForCodingAgent\ > python hyperflip.py
~~~

- **元素解析**：极具真实感的本地开发路径——专门在 E 盘建了个放 AI Coding Agent 的文件夹。
- **网页弹窗文案**：[Vibe Coder 日常] E:\FolderForCodingAgent\ —— 每个用 AI 写代码的程序员电脑里都有这么一个神秘文件夹。

### 14 · claude code > : Your account has been ban 三连破防

- **颜色**：`#562BD6` | **分区**：程序员与 Claude 封号血泪史 | **方位**：左下侧
- **bbox（旋转后）**：x 200-806, y 500-600，尺寸 606 x 100
- **bbox（原始照片）**：x 169-269, y 200-806
- **放大切片**：`crops/14.png`
- **原文**：

~~~
claude code > : Your account has been ban
Because Your R Chinese!
> return : FakE rea1iTy!
~~~

- **元素解析**：还原了国内程序员使用 Anthropic 终端编程神器 Claude Code 时最痛的领悟——风控极严，动不动就封号（ban）。其中 FakE rea1iTy 采用了经典的黑客极客拼写法 LeetSpeak（用数字 1 代替字母 l）。
- **网页弹窗文案**：[痛，太痛了] Claude Code 经典封号模拟器。那句用 LeetSpeak 写下的「FakE rea1iTy!」，凝聚了无数赛博难民的眼泪。

### 15 · > ip a 与 > 1.1.1.1 ohis cloudflare!

- **颜色**：`#8F2BD6` | **分区**：程序员与 Claude 封号血泪史 | **方位**：左下部底端
- **bbox（旋转后）**：x 310-600, y 594-664，尺寸 290 x 70
- **bbox（原始照片）**：x 105-175, y 310-600
- **放大切片**：`crops/15.png`
- **原文**：

~~~
> ip a
> 1.1.1.1 ohis cloudflare!
~~~

- **元素解析**：号被封了之后条件反射查 IP。搞笑点在于：上面还是 Windows 的盘符 E:\，查 IP 却敲了 Linux 专属命令 ip a；而且查出来的 1.1.1.1 是著名的 Cloudflare 公共 DNS / WARP 代理地址——破案了，挂着 Cloudflare WARP 免费代理用 Claude，不封你封谁！
- **网页弹窗文案**：[赛博精神分裂] 在 Windows 的 E 盘路径下敲 Linux 的 ip a 命令，查出来个 1.1.1.1（Cloudflare 节点）——终于找到 Claude 被封号的罪魁祸首了！

### 16 · 右上角死角的眼睛 + 倒写 Big Brother is looking AT U!

- **颜色**：`#C82BD6` | **分区**：打破第四面墙的互动陷阱 | **方位**：右上角
- **bbox（旋转后）**：x 846-962, y 112-246，尺寸 116 x 134
- **bbox（原始照片）**：x 523-657, y 846-962
- **放大切片**：`crops/16.png`
- **原文**：

~~~
BIG BROTHER
is looking AT U!
~~~

- **元素解析**：致敬乔治·奥威尔反乌托邦名著《1984》中的经典台词「Big Brother is watching you」。躲在笔记本最角落偷偷盯人。
- **网页弹窗文案**：[1984 彩蛋]「老大哥在看着你！」——躲在整页笔记最右上角的死角里暗中观察每一个偷看笔记的人。

### 17 · Do not flip this page horizontally → 与倒置四连嘲讽

- **颜色**：`#D62B9D` | **分区**：打破第四面墙的互动陷阱 | **方位**：正底部
- **bbox（旋转后）**：x 420-844, y 574-686，尺寸 424 x 112
- **bbox（原始照片）**：x 83-195, y 420-844
- **放大切片**：`crops/17.png`
- **原文**：

~~~
Do not flip this page horizontally →
（倒置书写，翻转 180° 后读作）
Why? / huh?
Why you do this?
R U boring? Nothing happen.
~~~

- **元素解析**：整页纸最绝的互动陷阱。作者预判了读者看到这句警告后一定会忍不住把本子（或手机/网页）倒过来看，于是提前用倒过来的字写好了四连嘲讽，还顺带把 Are you bored?（你很无聊吗）写成了人身攻击感拉满的 R U boring?（你这人是不是很无趣）。
- **网页弹窗文案**：[第四面墙陷阱] 既然都写了「不要翻转」，你为什么还要点开看？R U boring?（点击下方按钮，体验物理翻转嘲讽！）

## 四、文件清单

| 文件 | 说明 |
|------|------|
| `hyperpilf-标注.html` | 交互版：悬停看解析，点击画框弹出放大切片，17 色图例 |
| `hyperpilf-标注图.png` | 静态标注图（正常阅读视角 + 右侧 17 色图例） |
| `hyperpilf-标注图-原图方向.png` | 同一份标注，叠在照片原始方向上 |
| `hyperpilf-overlay.svg` | 矢量覆盖层（引用 hyperpilf-rotated.jpg），便于二次编辑 |
| `hyperpilf-elements.json` | 机器可读：颜色、双坐标系 bbox、原文/解析/文案/切片路径 |
| `hyperpilf-rotated.jpg` | 逆时针旋转 90 度后的底图 |
| `crops/01.png ... crops/17.png` | 每个元素的放大切片 |

> 坐标在 1023x770 底图上按笔画逐处核对（部分区域靠 4-8 倍放大切片确认），误差约 +-5 px。