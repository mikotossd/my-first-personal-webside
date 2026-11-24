# 音效文件说明 / Sound credits

本目录为 `/hyperflip` 彩蛋页（`public/hyperflip/index.html`）的音频源。

| 文件 | 用途 | 说明 |
| --- | --- | --- |
| `car-crash-and-siren.mp3` | 访问页面 50% / 点击控件 10% 分支 | Hyperflip 圈经典「车祸与警笛」采样（用户提供） |
| `DJ Raisei - FASTFUSION - 19 せかいから____がきえるとき.flac` | 原始母带 | 用户提供的 58MB FLAC，网页不用它 |
| `dj-raisei-fastfusion-19.mp3` | 访问页面 50% 分支（BGM） | 由上面的 FLAC 转码：160kbps CBR / 44.1kHz / 立体声 / 4:04，约 4.7MB（网页实际引用的是 `public/hyperflip/sound-effects/` 下的同名文件） |
| `konata-ahoge.mp3` | 点击控件 10% 分支 | 泉此方「にゃはは」（CV 平野绫），0.63s，来自 101soundboards 的官方游戏语音包（Lucky Star: Moe Drill / DS）。个人博客自用可以，商用不行 |
| `konata-nyahaha-long.mp3` / `konata-uun.mp3` / `konata-ii-kanji.mp3` | 备选 | 同一来源的更长语音，想换口味时改 `SFX_FILES.konata` 即可 |

## 页面里的音效行为

- 进入 `/hyperflip/`：50% 车祸+警笛 / 50% BGM。概率触发的 BGM **只放 10 秒**，随后 1.6 秒淡出；
  浏览器的自动播放被拦截时，10 秒从「第一次鼠标/键盘交互真正开始播放」时算起。
- 右上角 `PLAY BGM` 方框（沿用 COMPRESSION / DISTORTION 的效果器设计）：点击**完整播放**原曲；
  正在播放时再点即停止；若此刻放的是 10 秒试听版，点击会直接切成完整版。方框上写的是原曲名。
- 其它控件按钮：10% 总概率，再二选一触发车祸音或泉此方音效（BGM 会被短暂压低）。
- 左侧 60 根波形条：默认宽度 72px（60 根横条按栏宽 26%–56% 绘制），可拖动它右缘的把手
  左右拉伸（48–240px，双击把手恢复 72px，宽度存在 localStorage 的 `hyperflip.waveformWidth`）；
  只要有任何声音在播，就用 Web Audio Analyser 跟随实时频谱跳动；没有声音时恢复原来的随机脉冲 + 悬停联动。

## 关于「呆毛呆（あっぷっぷ）」

用户想要的「啊扑啊~呆毛呆~」原声出自 TV 动画 / niconico sm4317549「こなたでございま～す！」，
B 站重制版：<https://www.bilibili.com/video/BV1PB4y157DF/>（55s，带伴奏的 Remix）。

101soundboards 上约 3900 条 Lucky Star 游戏语音里没有这句（它不是游戏语音），所以这里用同一声优的
「にゃはは」代替。要还原原版，从上面的视频截 2-3 秒替换 `konata-ahoge.mp3` 即可：

```bash
ffmpeg -i BV1PB4y157DF.mp4 -ss 4.2 -t 2.5 -vn -ac 1 -ar 44100 -b:a 128k konata-ahoge.mp3
```

（该视频音轨本身带鼓点与伴奏，并非纯人声；截取起点按听感微调。）
