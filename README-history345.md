# 光屿调色 3.4.5 安卓工程

本次唯一安装候选为 versionCode 34500。先读 Report-3.4.5.md。上一版的指令及报告仅用于历史对照。原 Android Studio/Gradle 之外的构建链原样保留。界面源码由 assemble.py 组装成 assets/index.html，请改上游文件。design345 下的 HTML 和静态图片仅用于参考，实际程序复用 SVG 矢量路径。

1. 安装 JDK 21、Android SDK 35、对应 Build Tools、Python 3、bash、zip 和 unzip，设置 ANDROID_HOME。执行 `bash build.sh` 和 `bash verify345.sh`。可设置 BUILD_TOOLS 与 ANDROID_JAR 指向独立 SDK。包内保留 ONNX AAR、模型、RAW WASM 等。重建签名由 KEYSTORE 和 STORE_PASS 决定。未提供密钥时构建脚本会产生本地测试密钥，不能覆盖不同证书的安装。切勿把口令或签名文件放入源码归档。
2. 执行 `bash test345.sh` 测试 Java 几何与统计。装好 Playwright Python、Pillow、NumPy、Node.js、Chromium 和可用的 EGL/GLES 后，设 CHROME 为浏览器路径、APK 为构建出的安装包相对路径或绝对路径。执行 `bash run345.sh`。如有 3.4.4 的 assets/index.html，将 OLD 指向它以启用跨版验证。人像模型主机测试还需要与 Android 端对应的 ONNX Runtime 1.22.0 JVM JAR（build/testort.jar）、有授权的肖像文件 PORTRAIT，必要时设置 CROP=x0,y0,x1,y1。未包含私人照片及桌面测试 JAR。
3. 在本目录执行 `python3 check345cam.py`、`python3 check345still.py`、`python3 check345sky.py`、`python3 check345ui.py`。可选人像测试为 `python3 check345face.py`。用 TAG=old 和 APK 指向旧版再运行 check345ui.py，随后执行 `python3 audit345.py 旧版路径 新版路径`。这些命令会更新 tests/345 的同名证据，复查请用副本。device345.py 提供实际手机 ADB 采样，先看 --help。它仅采样部分进程与帧，不能替代完整端到端实测。
4. 测试材料见 tests/345，旧版设计清单见 design345。tests/345/mapping.csv 区分静态映射与实际验证，new-commands.json 是真实菜单枚举。相机故障原截图及参考视频未重新分发。源文件差异在 CHANGESET-345.txt。

## 下方为历史说明

# 光屿调色 3.4.3 安卓应用源码

本版为 Pinterest 真机诊断候选，未验收真实搜图。请先看 Report-3.4.3.md。构建后执行 bash verify343.sh 核验。可设置 CHROME、OLD 后用 bash run343.sh 回归，OLD 指向解压的 3.4.2 assets/index.html，测试环境需要 Playwright、Pillow 与 Node.js。tests/343 保存离线测试输出，device343.py 是可选的真机采样工具。其他带旧版编号的脚本和报告仅供历史对照。

只包含 Android 工程、内置资源、构建及回归测试材料。手机使用只需安装 APK。交付包不含用户照片、训练库或签名私钥。内置示例图沿用原项目。本版不包含签名凭据。

## 构建

JDK 21、Android SDK platform android-35 及 Build Tools 35.0.0、Python 3、bash、zip、unzip。设置 ANDROID_HOME，或用环境变量 BUILD_TOOLS 和 ANDROID_JAR 指定位置。在目录内运行以下命令。

```sh
python3 assemble.py
bash build.sh
```

构建时可设置 KEYSTORE 和 STORE_PASS 指向自己的密钥。默认在 build 中生成仅用于调试的测试密钥。自行生成的不同密钥无法覆盖已安装的交付版，勿因此卸载含有工程的应用。打包时两个 ONNX 文件必须以未压缩方式存储，其他原生库由安装器解压。保留第三方模型、代码和授权说明，包括 assets/ai、assets/ORT*、assets/Apache*、assets/GPL*、assets/SPEKTRA* 及 darkroom/license。请遵守各自授权，本组合测试包仅供非商业研究与评估。

## 工程索引

- AndroidManifest.xml 和 java/ 为安卓宿主，PhoneVision 管理任务、取消和回调，LocalVision 管理模型验证、归一化、张量检查与后处理。native/ 中包含 com.microsoft.onnxruntime:onnxruntime-android:1.22.0。
- mobile57.js 和 inspect48.js 负责本地分析调度、耗时、通道和模式切换。visibility49.js、selection50.js、evidence54.js、precision48.js 处理遮挡、证据融合和边缘，people36.js 负责人物选择与蒙版生命周期。trainui51.js 和 learn51.js 管理标注及轻量适配器。
- assemble.py 将各模块组装进 assets/index.html。不要只改生成文件。darkroom/ 包含胶片处理代码，构建 APK 直接复用随附资源。assets/ai/ 内含两份模型卡和 SegFormer 许可。
- 模型来源为 [SegFormer B0 量化权重](https://huggingface.co/Xenova/segformer-b0-finetuned-ade-512-512/tree/d3e5499fa8701ff0453ca940a8dfeae39b2f1504/onnx) 和 [Depth Anything V2 Small 量化权重](https://huggingface.co/onnx-community/depth-anything-v2-small/tree/4472b7362082ad9968fee890ca0f1e5aca36b93d/onnx)，使用各自的 model_quantized.onnx。模型摘要见 LocalVision.HASH。

## 测试

运行 node check57.js 或 check49math、check50、check51、check52、check53 等同类脚本。tests/326 仅为验证日志。可用 Python Playwright、Pillow、NumPy 和 CHROME 指向的 Chromium 运行 check46lut.py 与 check46gpu.py。迁移测试需指定 PREVIOUS_APK。涉及人物构图的测试依赖原样本和像素坐标，未附私人样本。testbridge.py 和 tests/Probe.java 仅在测试环境连接 APK 页面和 Java 推理，不进入 APK。若复现需将同版本 Java ONNX Runtime 作为 build/testort.jar，编译 tests/Probe.java 与 java/LocalVision.java 到 build/host。check57ui.py 从 PORTRAIT 指定的截图截取测试区，check48.py 和 check48ui.py 使用 CROP 定位。报告中的设备限制见指南。

## 3.2.6 新增验证

occlusion58.js 处理疑似虚假小脸、多尺度遮挡冲突、局部前背景色投影。matte45.js 负责原片采样。channels58.js 和同名 CSS 管理隔离显示的画面通道。check60.js 执行独立的 22118400 像素分块回归。check59.py 在 APK 环境变量指向已编译 APK 时运行缩放、抠图与互补性检查，设置 CHANNELS=1 可单独检查主画布通道。用 TAG 指定产物前缀，PORTRAIT 和 CROP 指定输入及裁切框。measure58.py 按固定样本区域汇总结果。基准只适用于同一构图。私有原片未收录，替换样本后需重设坐标。tests/326/results.txt 中 0 表示对应进程正常退出。仅验证移动应用，测试工具不参与 APK 打包。

## 3.2.7 移动编辑器

mobile61.js 和 mobile61.css 负责大图编辑、滚动工具栏、预览布局和返回键。photos.js 在导入完成后进入编辑模式。MainActivity 中的 ScreenMode 桥接 Android 系统栏。桌面产品未包含在交付中。

测试结果见 tests/327。设置 CHROME 指向测试用 Chromium，APK 指向 build/LUT-Studio-3.2.8.apk。运行 python check61.py 和 python check61export.py。人像测试 check61portrait.py 另需 PORTRAIT 环境变量指定真实人像和前述 Java 测试桥，可选 CROP 以四个逗号分隔的整数表示左、上、右、下边界。check39migration.py 需提供 PREVIOUS_APK。用户照片、签名密钥和测试截图不随源码分发。

## 3.2.8 本机恢复和选区

resume62.js 负责本机单槽恢复，studio62.js 对接触边提示、通道、反相、魔棒、套索和顶点编辑，grade62.js 由 assemble.py 注入调色工作线程。silk62.js 用于源图细化。对应测试结果见 tests/328。设置 APK、CHROME 后运行 python check62.py 和 python check62batch.py。node check62math.js 不依赖照片。check62ai.py 另需要测试用 Java 运行时与自行提供的人像测试照片。不要把 build 目录、原始用户照片或签名密钥打进分发源码。

## 3.2.9 蒙版与移动

motion63.js 实现基于最近高清帧和整图底图的手势变换，cache63.js 隔离小尺寸缓存并复用纯色蒙版。assemble.py 将这些代码注入对应的闭包。先运行 python assemble.py，再执行 bash build.sh。自行构建默认生成的本地测试密钥无法覆盖这里交付的签名包。

安装 Pillow 和 Playwright，设置 CHROME 为 Chromium 可执行文件的路径，设置 APK 为 build/LUT-Studio-3.2.9.apk。运行 python check63.py 与 python check63anchor.py。两个脚本自行生成样本。要复测基线，额外设置 OLD 指向 3.2.8 组装的 index.html 并运行 check63.py。OLD 只替换主页面。详见 tests/329。之前各版的测试路径按需要改为本版 APK。历史记录与当前测试结果分目录保存。

## 3.3.0 图层独立缓存

本版用 worker64.js 代替旧版 grade62.js 在工作线程中处理图层。layer64.js 在编辑器内管理图层版本、消息和画笔底图，fast46.js 维护浮点帧缓冲。assemble.py 注入以上模块。对照的完整计算路径保留在 base.html。编译脚本与 Build Tools 版本要求见文首。

验证需要 Python、Playwright、Pillow、NumPy 及兼容的 Chromium。设置 CHROME 后在项目根目录运行下列命令。运行旧版对照时再设置 OLD 指向 3.2.9 原版 assets/index.html，仅供 check64.py 使用。测试中的 GPU 计数检查需要 WebGL2 及 EXT_color_buffer_float。

```bash
export APK=build/LUT-Studio-3.3.0.apk
python check64.py
python check64size.py
python check64mask.py
python check46lut.py
python check46gpu.py
NOGPU=1 python check46gpu.py
python check63.py
python check63anchor.py
```

tests/330/results.txt 是 3.3.0 测试退出码。baseline 使用旧版页面，layers 使用本版页面。large 与 masks 对应 check64size.py 与 check64mask.py。模型测试需要自行准备测试照片，Java 测试桥编译时需同时提供 tests/Probe.java 和 java/LocalVision.java。只把构建所需输入和文本日志纳入压缩包。

## 3.3.1 安卓版

新增的可选云功能使用 android.permission.INTERNET，WebView 继续禁用直接外网读取。java/CutoutBridge.java 负责原生确认、单次密钥、固定服务地址与取消。cloud65.js 和 cloudUI65.js 管理羽化面板、人物裁切、透明通道回贴及压缩。motion63.js 与 channels58.js 管理视口预览，panel43.js、fast46.js 管理蒙版笔刷与局部预览。

使用 node check65math.js 测试人物边界和编解码。导出 CHROME 和 APK 环境变量后分别运行 python3 check65motion.py、python3 check65eraser.py 和 python3 check65cloud.py。旧页面对照可将 OLD 设为 3.3.0 版 assets/index.html。云回贴脚本使用模拟原生服务，无外发请求，人物测试需设置 PORTRAIT 和 CROP 为本地已授权的人像样本及裁片坐标。测试需先创建 build 目录。tests/331 中包含结果和校验摘要，手机操作见 Guide-3.3.1.md。

## 3.3.2 安卓网页节点与裁切（历史实现，已被 3.3.3 替换）

- canvas-node/ 保存从用户提供的 AI 画布项目 src/lib 中取得的 webImageDrag.ts、webPreviewDisplayMode.ts。canvas66.js 是它们经 Node 24 内置 stripTypeScriptTypes 处理后的本地脚本，已随包提供。更新这两份 TypeScript 时先执行 node canvas-node/compile.mjs，再按顶部步骤组装。安卓窗口布局和生命周期参考 src/components/ChromeNativeWebPreviewPanel.tsx，保留 OPEN_INTERNAL_WEBVIEW_PANEL 和 SYNC_INTERNAL_WEBVIEW_PANEL 接口，收起、下载和返回在宿主实现。
- crop66.js 管理原图坐标和手势。cloud65.js、cloudUI65.js 与 fix65.css 管理三个入口。java/WebNode.java 管理独立网页。java/CropProvider.java 仅向本应用提供当前 JPEG 的只读描述符。assets/read-result66.js 仅供用户主动选择网页下载或读取当前可见透明结果时运行。远端页面不注册本地编辑器的 JavaScript 接口。
- node check66.js 验证缩放与自由框坐标。指定 APK 和 CHROME 后可执行 python3 check66reader.py 验证受控网页和 Blob 传输。python3 check66node.py 测试本机模型、裁切、模拟网页节点回传、裁片保存、结果导入与工程重开，需要上文的人物测试环境。python3 check65cloud.py 单独测试 API 模式。tests/332/results.txt 记录各项最近一次退出状态，0 表示正常退出。首次迁移、笔刷和 LUT 测试曾引用上版文件名，已修正测试脚本重跑。网页脚本亦已修正未建图层时的测试计数。补充裁片保存后重新检查网页、API、读取及 APK 资源。测试不覆盖实际 WebView 站点兼容性和登录授权。

## 3.3.8

详见 Guide-3.3.8.md。Android 35 SDK 和 Build Tools 35.0.0，JDK 21。bash verify339.sh 可在构建完成后检查打包。browser/prepare.py 本版只处理内置 ORT 与应用资源，不再下载浏览器依赖。WebNode.java 单独创建 Chromium WebView，远端未注册编辑桥。CropProvider 是短期只读裁片，CutoutBridge 只在本地编辑器可见。feature72.js 负责发送批次、合并、对比和自动调色。nodes69.js、materials71.js、transform71.js 和 warp71.js 管理坐标、项目、收藏和透视。

回归测试需 Python 3、Playwright、Pillow、Chromium 和 Node.js。配置 CHROME 为本地 chromium 路径，APK 为生成包路径。check72.py 检查编辑器回贴，check72upload.py 在拦截网页内验证 Java 注入片段，check72tone.js 覆盖曲线、曝光方向和边界。tests/338 下为本轮日志，results.txt 中 0 表示最终运行成功。核对脚本见 run339.sh。旧版本测试中涉及扩展或旧版 UI 的用例不适用于本版。模型回归需要自备测试肖像、适用于宿主的 ONNX Runtime Java 1.22.0 测试 jar 及编译的 Probe。

## 3.3.9

见 Guide-3.3.9.md。用 bash build.sh、bash verify339.sh 构建和验包。run339.sh 使用 APK 提取的正式资源，包含新用例 check73web.py、check73crop.py 与 check73collect.py，替代历史的 check72upload.py。WebNode.java 从 assets 加载 transfer73.js 和 collect73.js，photopea73.html 由内置资源拦截器提供，外部页面无本地编辑桥。nodes69.js 保留可重入的裁切编辑器，CutoutBridge.java 对分片顺序、长度、JPEG 尺寸和当前任务号进行验证。tests/339/results.txt 为最终结果。旧版说明仅作历史记录。

## 3.4.0 网页节点专项测试版

本版运行 bash build.sh、bash verify340.sh 和 bash run340.sh。旧版脚本仅作为历史材料。tests/340/ 是当前构建的本地结果，其他数字目录是历史记录。运行 check74.py 需要 Playwright、Chromium 与随包 sample.jpg。离线 DOM 用例不连接 Pinterest。运行可选模型回归需额外提供适用的本机 ONNX Runtime JAR、PORTRAIT 和 CROP，详见脚本。无需这些测试输入即可打包 Android APK。

入口为 java/WebNode.java。网页会话、浏览记录、系统填充、诊断和弹窗由 NodeSession.java 维护。NodePolicy.java 控制记录范围和 Lens 站点。SiteAccount.java 负责用户自填账号备注的加密。LensFlow.java 和 assets/lens74.js 接入文件选择与结果观察。CutoutBridge.java 和 MainActivity.java 转发手机文件选择、Chrome 标签返回及应用生命周期事件。仅本地编辑器注册安卓桥，远程页面不注册。详见 Report-3.4.0.md。当前没有已登录站点与实体手机验收结论。

## 3.4.1 工具栏、图层和渲染候选版

请先读 Guide-3.4.1.md 和 Report-3.4.1.md。先用 python3 assemble.py 生成 assets/index.html，bash build.sh 再打包签名。使用 bash verify341.sh 校验成品。回归需要 Python Pillow、Playwright、兼容 Chromium、Node、JDK，设置 CHROME 为浏览器可执行文件。bash run341.sh 运行回归。跨版本测试的 OLD 环境变量指向原 3.4.0 assets/index.html。device341.py 为单独的手机采样工具，未执行真机验收。各历史版本的说明和脚本仅供回查。

## 3.4.2 统一候选版

本次以 Guide-3.4.2.md 和 Report-3.4.2.md 为准。使用 bash build.sh 组装并签名，bash verify342.sh 验包。回归入口为 bash run342.sh。OLD 可指定原 3.4.1 的 assets/index.html。tests/342 存放当前执行记录。check76live.py 与 check76pins.py 使用离线夹具。真机采样入口为 device342.py。旧脚本和旧文档仅供对照，签名私钥不随源码分发。
