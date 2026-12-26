# OpenWords · 等你 120 毫秒

一只发条玩具已经跑出了书的边缘，跳跃键才落下。第一次，它掉了下去。给同一次按键多留 120 毫秒，它便跳到了下一本书上。

这个动作来自 OpenWords 的第 001 号词条「土狼时间」。倒带时，钟表真的反转，第二次按键由同一套机械模型放慢重拍。片尾桌面上的照片来自本片的第 8、47、813 帧。照片上的「拟音艺术」「景深与焦外散景」「挤压与拉伸」也能在词典里搜到。

## 先看片

横竖版都长 48 秒，每秒 25 帧。竖版重新取景、摆放桌面照片、编排文字和交互。两版共用一条 48 kHz 立体声终混。对白以字幕出现，机械声和配乐负责节奏。

| 文件 | 用途 |
| --- | --- |
| `dist/OpenWords-等你120毫秒.mp4` | 1920 × 1080 横屏，H.264 + AAC |
| `dist/OpenWords-等你120毫秒-竖屏.mp4` | 1080 × 1920 竖屏，H.264 + AAC |
| `dist/OpenWords-等你120毫秒.mov` | 横屏 ProRes 422 HQ + 24 位 PCM 母版，单独交付 |
| `dist/covers/` | 两张标题封面、无字原图及对应的 Blender 场景 |
| `captions/zh-Hans.vtt`、`captions/en.vtt` | 可选的中文听障字幕和英文字幕，含关键声音提示，两版共用 |

## 打开制作工程

将制作工程 ZIP 完整解压，保留目录结构。在 Blender 5.2 中打开 `film/dist/` 下以 `-剪辑.blend` 结尾的文件。时间线使用相对路径，适合整包移到另一处。从第 34 帧打开，播放范围为第 0 至 1199 帧。鼠标移到时间线，按 Home 可以看到全部镜头。

| 轨道 | 内容 | 编辑方式 |
| --- | --- | --- |
| 1 | 无字备选 | 在第 2 轨选中「我明明按了跳」「同一次按键」「词典与照片」或「谢幕」的对应片段，按 H 隐藏，露出同位置的无字画面。保留书页和道具本身的印字。 |
| 2 | 正片 | 20 个有切点的画面片段引用同版 MP4。字幕已经合入画面。 |
| 3 | 终混 | 默认播放本片终混。 |
| 4、5 | 配乐、拟音与音效 | 默认静音。要重新平衡声音，先静音第 3 轨，再打开第 4、5 轨。分轨位于总线增益和限幅之前。 |

`dist/blend/` 与 `dist/blend-tall/` 各有 16 个带相机与动作关键帧的三维场景。`atlas.blend` 已嵌入五张纸面贴图。其余四段产品演示由 `titles.py` 和 `vertical.py` 编排，录制内容在 `dist/ui/`。制作包省去了可重算的全分辨率 PNG 序列和另交的 ProRes 母版。重剪现有片段无须重新渲染三维场景。

本机 Blender 5.2.3 直接导出 48 秒剪辑时，音轨末尾会多出 1,024 个采样，约 21 毫秒。交付的 MP4 和 MOV 由 `editor.py` 输出。重剪后如果需要严格等长，可按画面时长裁去导出音频的尾部。

## 背后的真实操作

`capture.mjs` 对本地构建做了三项校验。搜索「边缘起跳」只命中「土狼时间」，关闭宽限后掉落、开启后登台，复制结果与该词的 `promptExample` 逐字相符。脚本在浏览器内存中接收复制内容。片中的搜索栏、实验室动画和复制按钮来自这些截图。为便于阅读，另排了标题、状态和竖屏提示词。钟表和指针是叙事道具。

词条及计数取自 `public/terms.json`。本次采集对应网站版本 `033ea39` 的 464 个术语、14 个领域、2,320 条提示词。标志来自 `assets/logo.svg`。片尾二维码打开 [OpenWords](https://jackengineer.github.io/openwords/)。如迭代了站点布局或词条，重录后检查截图裁切、长句换行、计数及书页。

配乐和拟音原带由 Sound 为本片生成。`mix.py` 将上弦、脚步、按键、翻页等声音按画格重新剪辑，并合成气流、弹跳和提示音。两条原带位于制作包的 `film/dist/sound/score.wav` 和 `foley.wav`。Git 仓库只保存制作代码和说明。

## 从源码重新制作

以下命令在仓库根目录或已解包的工程根目录运行。制作包已带有实录、两条原带、标志和词条数据。仅有 Git 检出时，需从制作包取回声音素材和网页实录，或在完整网站仓库内重新录制界面。网页构建产物位于根目录 `dist/`，视频素材单独放在 `film/dist/`。

制作环境为 macOS、Blender 5.2.3、FFmpeg、FFprobe、ImageMagick 7 和 Python 3.12。Python 使用 NumPy、SciPy、Pillow、OpenCV、SoundFile 和 qrcode。中文字体为苹方和宋体，西文使用 Iowan Old Style、Helvetica Neue 和 Menlo。若系统字体目录不同，可通过 `PINGFANG` 指定苹方 TTC 路径，并在 `printshop.py` 调整其余字库路径。工程包不分发系统字体。

重新采集时，在完整网站仓库运行下列命令。脚本用 Playwright 驱动本机 Chrome，并将请求限制在本地构建内。若当前 Node 环境无法解析 `playwright`，可把 `PLAYWRIGHT_MODULE` 设为已安装模块的路径。

```sh
pnpm build
node film/capture.mjs
```

先生成片尾照片依赖的三帧，再排印书页。默认跳过已完成的帧。按需添加 `--force` 重拍指定镜头，`--proof --width 640 --samples 4` 可单独试拍低分辨率版本。横屏用 `--width` 指定试拍宽度，竖屏另加 `--portrait`。

```sh
blender -b --factory-startup --python-exit-code 1 -P film/shoot.py -- wind step home --frames 8 47 813
python3 film/printshop.py
blender -b --factory-startup --python-exit-code 1 -P film/shoot.py -- all
blender -b --factory-startup --python-exit-code 1 -P film/shoot.py -- all --portrait
python3 film/mix.py
python3 film/editor.py
python3 film/editor.py --portrait
python3 film/editor.py --master
```

`cut.py` 是镜头表，帧号从 0 起，区间包含起点、不含终点。只看某帧可运行 `python3 film/editor.py --frames 138 249 413 723 1090`。两次按键落底分别见第 138 和 710 帧。

```sh
python3 film/check.py film/dist/OpenWords-等你120毫秒.mp4
python3 film/check.py film/dist/OpenWords-等你120毫秒-竖屏.mp4
python3 film/check.py film/dist/OpenWords-等你120毫秒.mov
```

检查涵盖全片解码、帧数、亮度、连续画格变动、声画时长、响度、真峰值和片尾六个时刻的二维码。检测结果会区分直接识别与缩图放大后识别。加 `--frames` 和目录名，可导出逐秒与切点画面。

重新打包前，以下命令将按镜头表重新生成剪辑工程。若已手工修改过时间线或场景，请先另存自己的版本。

```sh
blender -b --factory-startup --python-exit-code 1 -P film/cover.py --
python3 film/cover.py
blender -b --factory-startup --python-exit-code 1 -P film/shoot.py -- all --blend
blender -b --factory-startup --python-exit-code 1 -P film/shoot.py -- all --blend --portrait
python3 film/editor.py --plates
python3 film/editor.py --plates --portrait
blender -b --factory-startup --python-exit-code 1 -P film/timeline.py --
blender -b --factory-startup --python-exit-code 1 -P film/timeline.py -- --portrait
python3 film/bundle.py
```
