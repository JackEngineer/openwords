# OpenWords · 第三球免费吗？

先点一杯冰淇淋。一球 9 元，三球 18 元。小红还在犹豫，柜台上多了一杯，两球也卖 18 元。

和两球比，第三球确实不加钱。可小红只想吃一球，真改点三球就要多付 9 元。三球从头到尾没降价。中杯和它同价、又少一球，让三球看上去更值。这就是本片用来解释第 284 号词条「诱饵效应」的例子。选杯是情境演示，片中没有使用顾客选择比例。

## 选片

文件在 `film/scoop/dist/`，以 `OpenWords-第三球免费吗` 开头。先看[小红书文案](./小红书文案.md)，首发建议用「短剪」和「3x4-选一杯」。

| 版本 | 尺寸和时长 | 观众看到什么 |
| --- | --- | --- |
| 短剪 | 1080 × 1920，16 秒 | 先选杯，再加中杯。片尾拿掉中杯，回到开头的问题。 |
| 竖屏 | 1080 × 1920，32 秒 | 多看一次转台对照，实际复制提示词，看小红最后选了哪杯。 |
| 横屏 | 1920 × 1080，32 秒 | 同一故事单独取景、排字，片尾二维码直达[诱饵效应](https://jackengineer.github.io/openwords/?term=decoy-effect)。 |

三版都用 25 fps、BT.709 和 48 kHz 双声道。MP4 用 H.264 和 AAC。独立 MOV 母版用 ProRes 422 HQ 和 24 位 PCM。无旁白，中文标题已经合成。工程包的 `dist/captions/` 另有中英文 WebVTT 和 SRT，包含声音提示，可按需外挂。每种语言短版 9 条、长版 16 条。中杯在第 67 帧落桌，这时字幕才给出两球的价格。

- 小红书发布包包含两条竖片、两张 3:4 封面、一张 9:16 封面、发布稿和两份纯文本。手机上打开「标题和正文.txt」，第一行是标题，其余是正文和话题。「置顶评论.txt」里有完整提示词。两条竖片都不放二维码。
- 制作工程包另有横片、横屏封面、三条剪辑时间线、底片、透明标题、分轨、字幕、三维场景和重建脚本。完整解压后在解压目录运行 `shasum -a 256 -c SHA256SUMS` 可以校验文件。
- 三份播放文件和三份母版可直接从 `dist/` 取用。压缩包内省去 MOV 母版和 1,200 张三维动画中间帧。Git 只保存制作代码和说明。

## 剪点和实录

两版共享 `board.py` 的分镜表。帧号从 0 起算，区间包含起点，不含终点。横竖机位分别拍摄。长短版都用原速的三维动作。

| 镜头 | 32 秒版 | 16 秒版 | 关键动作 |
| --- | --- | --- | --- |
| order | 0–50 | 0–50 | 一球和三球先后晃动，小红左右看 |
| offer | 50–110 | 50–110 | 第 67 帧中杯落桌 |
| twins | 110–175 | 110–168 | 从中杯的 18 元价签拉开，看见另一张 18 元价签 |
| pause | 175–235 | 168–220 | 小红举勺，想起自己只要一球 |
| bill | 235–300 | 220–270 | 按下 3，收银机从 9 元翻到 18 元 |
| search | 300–400 | 270–342 | 在 OpenWords 搜“性价比”，圈出「诱饵效应」 |
| compare | 400–475 |  | 三球不动，转台拿两球替换一球 |
| copy | 475–575 |  | 选择第 5 条实战提示词，点复制 |
| hide | 575–675 | 342–400 | 拿掉中杯，短剪在回到开场机位时收尾 |
| treat | 675–800 |  | 小红尝一口 9 元的冰淇淋，嘴角沾上草莓 |

`capture.mjs` 用本机构建的网站检验搜索、详情链接、选择提示词和复制。剪贴板由测试页面内的内存对象替代。搜索框、词条名、选项、提示词节选、复制按钮与回执来自这些实录。画面将它们拆开放大，配上专为本片制作的小票机和注释。小票是影片的表现手法。完整提示词是 P1420「诱饵定价伦理与信任审查」，保存在 `dist/ui/source.json`，也附在发布稿里。想审查自己的定价时，替换方括号内的示例并把提示词交给 AI。

## 打开剪辑工程

完整解压并保留目录结构，用 Blender 5.2 打开 `film/scoop/dist/*-剪辑.blend`。把鼠标放到时间线上按 Home 查看全片。只剪辑已有素材无需重跑三维渲染，也无需安装字体。

| 轨道 | 默认状态 | 用法 |
| --- | --- | --- |
| 1 · 底片与实录 | 开 | 按镜头拆分，保留三维道具价格、小票、真实界面和片内品牌图形。 |
| 2 · 透明字幕 | 开 | 每镜一段透明 PNG 序列，可单独隐藏或移动。改字见下文。 |
| 3 · 成片对照 | 关 | 打开时覆盖下方两轨，方便和交付的 MP4 比较。底片独立编码，重新合成会有少许像素差异。 |
| 4 · 终混 | 开 | 长版用 `sound/mix.wav`，短版用 `sound/short-mix.wav`。 |
| 5、6 · 配乐与动作声 | 关 | 要重新配平，先关第 4 轨，再打开这两轨。分轨已应用共同增益。 |

本机 Blender 5.2.3 单独混缩 WAV 时会在结尾多写 1,024 个静音采样，约 21 毫秒。需要对齐剪点时，直接使用包中的终混或按片长截断。交付的 WAV、MP4 和 MOV 均按实际片长导出。

`scenes/tall/` 和 `scenes/wide/` 各有 8 个带关键帧的场景，`press/` 有两台小票机底图和场景，`art/` 有 4 个独立封面机位和底图。红招牌的字是三维几何体，改招牌要按下文重拍 `trio`。改动过的时间线或场景请另存，重建脚本会写回同名文件。

## 改字和重建

从仓库根目录或完整制作包的解压目录进入 `film/scoop`。改 `lines.json` 时保留各镜头的行数和强调词，较长的句子要复查换行和留白。额外叠加的中文标题用下列命令重做。网站实录、三维道具和封面招牌各有独立来源。外挂字幕在 `captions.py` 维护。

```sh
cd film/scoop
python3 editor.py --short --titles-only
python3 editor.py --portrait --titles-only
python3 editor.py --titles-only
python3 captions.py
```

重新打开剪辑时间线即可查看。第 3 轨仍是原成片。只需试拍一个镜头时，可先用低精度模式，结果单独写入 `dist/proof/`。

```sh
blender -b --factory-startup --python-exit-code 1 -P shoot.py -- bill --portrait --proof --cpu --percent 38 --samples 4 --frames 0 12 24 40
```

重建整片时在 `film/scoop` 运行下列命令。三维动画默认续拍缺帧，重拍指定镜头时将 `all` 换成镜头名，加 `--force`。需要更新可编辑场景时，还要单独执行对应的 `--blend` 命令。

```sh
python3 soundtrack.py
blender -b --factory-startup --python-exit-code 1 -P shoot.py -- all --portrait
blender -b --factory-startup --python-exit-code 1 -P shoot.py -- all
blender -b --factory-startup --python-exit-code 1 -P shoot.py -- all --portrait --blend
blender -b --factory-startup --python-exit-code 1 -P shoot.py -- all --blend
blender -b --factory-startup --python-exit-code 1 -P press.py --
blender -b --factory-startup --python-exit-code 1 -P windows.py --
python3 titlecards.py
python3 editor.py --short
python3 editor.py --portrait
python3 editor.py
python3 captions.py
blender -b --factory-startup --python-exit-code 1 -P sequence.py -- --all
python3 bundle.py
```

制作环境为 macOS、Blender 5.2.3、Python 3.12、FFmpeg 8、Pillow、NumPy、SciPy、OpenCV、SoundFile 和 qrcode。重排文字使用苹方、宋体、Iowan Old Style 等系统字体，不随包分发。Sound 为本片生成配乐和拟音原带。`soundtrack.py` 按帧剪辑动作声、合成气流与弹跳，对音乐和拟音分轨施加相同的增益曲线。两条分轨按 24 位 PCM 逐采样点叠加可以还原终混。

## 重新采集网站

制作包已经带有网页截图、标识和两条声音原带，直接解压即可重剪。包里没有网站源码、`package.json` 或前端依赖。只在需要重新拍摄网站时执行这一步。

要复现本片的网站版本，准备一份完整的 OpenWords 仓库检出，网站代码使用 `2083fac`，并从制作包取出 `film/scoop/capture.mjs` 放到该检出的同一相对路径。这个提交早于第三支影片。使用新版网站时，搜索结果数和布局可能有变化。需要仓库的前端依赖、Chrome、Playwright 和 ImageMagick，可用 `PLAYWRIGHT_MODULE` 指定已有的 Playwright 模块。在完整仓库根目录执行以下命令。

```sh
pnpm build
node film/scoop/capture.mjs
mkdir -p film/scoop/dist/press
magick -background none -density 864 assets/logo.svg -strip film/scoop/dist/press/logo.png
```

复查 `film/scoop/dist/ui/source.json` 中的词条和提示词后，可将生成的 `dist/ui/` 与 `dist/press/logo.png` 放回制作包的 `film/scoop/` 下。若从包含本片脚本的 Git 检出开始重建，还需从制作包取回 `film/scoop/dist/sound/score.wav` 和 `foley.wav`。

## 验证

在 `film/scoop` 运行。无文件参数时检查分镜表和价签反例。`--sound` 检查分轨、音量及结尾静音，并将落杯、勺响、收银铃、转台和复制的中英字幕起点与动作声分轨里的峰值比对。传入视频后完整解码，验证分辨率、帧数、编码、BT.709、时长、亮度、连续运动、响度和峰值。价签检查只用于本片的青绿色牌面。先找青色边缘，再按牌面色块的覆盖率排除标题阴影，最后读取指定稳定时段内的字形数量、宽高比和数字内圈位置。短剪另比首尾画面，横版另查片尾二维码的 4 档尺寸。可加 `--frames <目录>` 保存抽帧。

```sh
python3 verify.py --sound
for ext in mp4 mov; do
  python3 verify.py "dist/OpenWords-第三球免费吗-短剪.$ext" --short
  python3 verify.py "dist/OpenWords-第三球免费吗-竖屏.$ext" --portrait
  python3 verify.py "dist/OpenWords-第三球免费吗-横屏.$ext"
done
```
