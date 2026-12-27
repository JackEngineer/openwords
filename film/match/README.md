# OpenWords · 把月亮剪进咖啡

月亮落到咖啡杯里，杯口接上黑胶唱片。第二次，唱片和摩天轮沿同一个方向转。先让观众看到这两种切法，再用第 151 号词条「匹配剪辑」说明怎么做。

## 先选片

成片放在 `film/match/dist/`，文件名以 `OpenWords-把月亮剪进咖啡` 开头。

| 版本 | 尺寸、时长 | 内容 |
| --- | --- | --- |
| 短剪 | 1080 × 1920，16 秒 | 首发建议。第 1、2 秒连续两刀，第 3 秒开始搜词。片尾月亮从杯里升起，接回第一帧。 |
| 竖屏 | 1080 × 1920，32 秒 | 展开讲解大小、圆心和硬切，实录复制提示词，结尾拉回天台。 |
| 横屏 | 1920 × 1080，32 秒 | 重新取景和排字，片尾可扫码打开「匹配剪辑」。 |

三版都用 25 fps、BT.709 和 48 kHz 立体声。MP4 为 H.264 加 AAC，MOV 为 ProRes 422 HQ 加 24 位 PCM。无旁白，片内已有中文标题和关键操作说明。`captions/` 中的中英字幕含动作及声音提示，提供 WebVTT 和 SRT，按需外挂。

[小红书文案](./小红书文案.md) 可配合 `covers/` 的两张 3:4 封面使用。两支竖片都不放二维码。小红书发布包只含竖片、竖向封面和文案，制作工程包另含横片、分轨、源文件及字幕。MOV 母版单独保留。所有媒体都在 Git 忽略的目录内。

## 怎么剪

开头的两个剪点都把圆心放在画面中央。第 24 帧的满月和第 25 帧的杯口直径约为短边的 64.6%，第 49 帧的杯口和第 50 帧的黑胶约为 71%。对齐后直接硬切。后半段唱片回到正俯拍时，换成直径约为短边 69.5% 的摩天轮，切点在长版第 550 帧、短剪第 250 帧。两版都从第 0 帧计数。

在 OpenWords 搜“形状”可找到「匹配剪辑」。进入实战提示词库，选“短片匹配剪辑转场设计”。画面中的搜索框、时间线动画、提示词和复制回执来自本地构建，按镜头放大、分区排版。片中的四行短句是填入自己镜头后的示例。原文 P0751 保存在 `dist/ui/source.json`。

## 打开剪辑工程

完整解压制作工程，保留目录结构。用 Blender 5.2 打开 `film/match/dist/*-剪辑.blend`。把指针放到时间线上按 Home 查看全片。播放时默认显示第 1、2 轨并只播放第 4 轨。

| 轨道 | 用法 |
| --- | --- |
| 1 · 底片与实录 | 按镜头拆好，保留真实界面、道具印字和对齐辅助线。 |
| 2 · 透明字幕 | 隐藏这轨可去掉另加的标题和标识。每段是透明 PNG 序列，改字见下文。 |
| 3 · 成片对照 | 默认关闭。打开后覆盖前两轨，可和交付的 MP4 比较。底片和视频分别编码，重新合成时会有轻微像素差异。 |
| 4 · 终混 | 直接使用 `sound/mix.wav` 或 `sound/short-mix.wav`。 |
| 5、6 · 配乐与动作声 | 要重新配平，先关第 4 轨再打开这两轨。共同增益已应用到分轨。 |

`scenes/` 有横屏 7 个、竖屏 8 个带关键帧的三维工程，竖屏额外的 `rise.blend` 是短剪的「杯中月」。`art/` 有独立封面机位和无标题底图。工程包省略了 842 张渲染中间帧，已有底片和标题足够重剪。可在解压目录执行 `shasum -a 256 -c SHA256SUMS` 验证原包。

单独使用 Blender 的声音混缩时，本机 5.2.3 会多写一个缓冲块。按 1024 个采样点混缩时，末尾多出约 21 毫秒静音。需要精确对齐时直接用包内 WAV，或把重新混缩的声音截到 16 或 32 秒。

## 改字和重建

以下命令在仓库根目录或解压目录执行。制作环境为 macOS、Blender 5.2.3、Python 3.12、FFmpeg 8、Pillow、NumPy、SciPy、OpenCV、SoundFile、qrcode。文字沿用前作的苹方、宋体和 Iowan Old Style 等系统字体，字体文件不随包分发。只打开时间线无需 Python 或字体。

修改 `film/match/lines.json`，保留各镜头的行数并检查长句换行。关闭 Blender 时间线后，执行对应指令重建透明标题，再打开时间线。第 3 轨仍指向原成片。可选字幕在 `captions.py` 单独维护。

```sh
cd film/match
python3 editor.py --short --titles-only
python3 editor.py --portrait --titles-only
python3 editor.py --titles-only
python3 captions.py
```

若要重新拍摄，先从仓库根目录切换到 `film/match`。以下流程使用包内已有的原始配乐、拟音、品牌图形及界面实录。配乐和瓷器、按键等拟音由 Sound 为本片生成。唱针噪声、气流、时间对齐、剪辑及终混由 `soundtrack.py` 完成。

```sh
cd film/match
python3 soundtrack.py
blender -b --factory-startup --python-exit-code 1 -P shoot.py -- all --portrait
blender -b --factory-startup --python-exit-code 1 -P shoot.py -- all
blender -b --factory-startup --python-exit-code 1 -P shoot.py -- all --portrait --blend
blender -b --factory-startup --python-exit-code 1 -P shoot.py -- all --blend
blender -b --factory-startup --python-exit-code 1 -P cupshot.py --
python3 titlecards.py
python3 editor.py --short
python3 editor.py --portrait
python3 editor.py
blender -b --factory-startup --python-exit-code 1 -P sequence.py -- --short
blender -b --factory-startup --python-exit-code 1 -P sequence.py -- --portrait
blender -b --factory-startup --python-exit-code 1 -P sequence.py --
python3 captions.py
python3 bundle.py
```

`shoot.py` 默认续拍缺帧。只重拍短版最后一镜时，在 `--` 后使用 `rise --portrait --force`，之后重导短剪。修改三维场景后要另加 `--blend` 更新相应工程。`--proof` 会把低精度试拍写入独立目录。`board.py` 记录镜头区间和两种时长的取帧关系。

从全新 Git 检出开始时，先从制作包取回 `dist/sound/score.wav` 和 `dist/sound/foley.wav`。在仓库根目录执行下列命令更新本机网页实录与图形。需要 Chrome、Playwright 和 ImageMagick。若 Playwright 不在项目中，可通过 `PLAYWRIGHT_MODULE` 指向本机现有模块。

```sh
pnpm build
node film/match/capture.mjs
mkdir -p film/match/dist/press
magick -background none -density 864 assets/logo.svg -strip film/match/dist/press/logo.png
```

## 复查导出

从 `film/match/` 执行。无参数模式先喂入正确及错误的圆、转向和转速。传入文件后完整解码，核对切点圆周、局部光流方向、帧数、画幅、色彩、音画长度、音量和峰值。横版另查六个时刻的四档二维码尺寸。用 `--frames <目录>` 可输出抽查帧。

```sh
python3 verify.py
for ext in mp4 mov; do
  python3 verify.py "dist/OpenWords-把月亮剪进咖啡-短剪.$ext" --short
  python3 verify.py "dist/OpenWords-把月亮剪进咖啡-竖屏.$ext" --portrait
  python3 verify.py "dist/OpenWords-把月亮剪进咖啡-横屏.$ext"
done
```
