# 光屿调色 · 第一阶段相机研发分支 AV365

应用为 studio.lut.guangyu.beta，3.4.8-beta.6 (34806)，minSdk 28，targetSdk 35。AV357 到 AV365 是同一版本码下的测试批次，不能按版本码确认具体文件。以 tests/365/current.sha256 为准。工程不包含签名私钥、用户相册、私人账号或自动上传逻辑。此构建暂不用于正式发布。第二、三阶段未进入。

## 变更与定位

- 输入比对见 tests/363/inputs.sha256、reconcile.log、tests/354/inheritance.csv。AV360 源码压缩包与 AV362 增量按顺序解压。AV363 重编后，43 个非签名条目与保存的旧 APK 逐一比对，见 tests/363/recovered.log。AV363 在回放旧包时用新 ZIP 比较重复签名，出现失败，原日志保留在 tests/364/previous。AV364、AV365 均用各自同一 aligned.apk 验证重复签名。不同时间构建出来的 ZIP 日期等字段可不同。
- tests/365/changed.csv 列出相对 AV360 的增量。各批次 before 和 apply.py 供审阅，当前 java/ 与工程根目录脚本已含修改。不要依次重复执行还原脚本。tests/361 中的纹理线程实验没有合入。
- MovieFile352 的 PcmSpool362 在内存中保留最多 750 块，每块不超过 4,096 字节。超过后进入最多 8,192 槽的私有循环文件，每槽两个长度字节加 4,096 字节数据。文件打开后立即解除路径，随句柄关闭回收。介质不足、写入失败或超限需报告异常。此机制只缓解编码积压，无法复原输入端没有采集的声音。
- 当停止录像且至少积压 48 个 PCM 块时，MovieSession352 对当前仍有效的同一相机会话暂停重复请求，保留已提交的 JPEG 请求。录音收尾仍有时间上限。完成后经 updateAll 恢复。帧与 PCM 对齐通过 AudioClock354.covers 检查最早保留的真实音频，Android 实时时基下剔除超过预录窗口的过期初帧。首帧对齐、实际内容同步、末端偏差、全静音、采集缺口分开验收。
- Live354.freeze 按曝光时间在静态存盘完成前锁定已取得的前后窗口。未取得 JPEG 时不发布。JPEG 时间不同则重新选取，连续性门槛仍为 300 ms。有效动态覆盖快门前后各至少 1.5 秒。tests/364/pin.log 为合成帧测试。
- PreviewTiming351.rate 对成功提交的每路传感器时间戳取最近至多 240 个间隔。界面将目标、提交速率、长间隔分别标出。文件实际帧率由存储记录单独提供。tests/365/ui 是从已打包 HTML 资源运行的浏览器截图，使用模拟回调，不证明相机实际输出及系统 WebView 可用。
- 首次启动测试遭遇系统服务重启，见 tests/364/startup。首轮安装失败不能用作功能结论。后续模拟器原始日志与覆盖安装校验按批次查看，测试目录中早期未完结果以最新独立测试包为准。模拟器使用软件 CPU 和图形渲染，不能据此预测小米 14 Ultra 的性能。

## 复现路径

请在单独副本运行，原脚本会更新同名日志。需要 JDK、Android SDK Platform 35 与 Build Tools 35、Python、NumPy、Pillow、Playwright 与匹配 Chromium、FFmpeg/FFprobe、zip、unzip、adb。源码保留 build/old.html 作为旧版比对输入。

1. 配置 ANDROID_HOME、BUILD_TOOLS、ANDROID_JAR、CHROME。完整历史回归还会用到工程同级 inputs 目录内的 3.4.7 旧包和源码、frame-ref 参考图及 build 下的 Beta 3、Beta 4 旧 APK。验签脚本要求已配置授权的独立签名目录 GUANGYU_KEY_DIR。签名凭据不会放进源码包。
2. 运行 bash build.sh 和 APK=build/Guangyu-3.4.8-beta.6.apk bash verify348.sh。复测签名需保留本次生成的 build/aligned.apk 与对应的签名成品。用 python tests/356/compare.py 文件一 文件二 核对非签名条目。
3. 在工程根目录运行 bash tests/363/local.sh、bash tests/364/verify-pin.sh。运行 java -m jdk.compiler/com.sun.tools.javac.Main -d build/rate java/PreviewTiming351.java tests/365/RateTest.java，再运行 java -cp build/rate studio.lut.printlab.RateTest。
4. 运行 bash tests/354/full.sh 和 bash tests/365/regress.sh。后者的 current.sha256 针对本次保存的 APK。重建后应另存构建哈希，避免将新包冒充本包。指定 APK 后运行 python tests/365/ui/rate.py 和 python tests/365/ui/run.py。
5. 仅在空白测试模拟器运行会替换探针与覆盖安装应用的设备脚本。执行 bash tests/365/build-probes.sh、bash tests/365/slow-build.sh、bash tests/358/markers/build.sh、bash tests/362/spill/build.sh。模拟器就绪后分次运行 bash tests/365/markers/run.sh、bash tests/362/spill/run.sh、bash tests/365/device.sh。该脚本逐项目保留失败，须检查各项日志，不能根据脚本退出码判定全部通过。探针用原生相机类，测试活动直接接收原生事件，未经过完整 WebView 页面操作。
6. python tests/362/validate.py 测试批次/manual 用于同组原始与合成视频、抓拍、音轨、帧间隔校验。任一检查失败返回 1。python tests/365/measure.py 重新解码测试片，生成 clips.csv、frames.csv、pcm100ms.csv。相邻解码图像完全相同可能是场景静止，数字零采样也可能是环境安静，均不能单独证明掉帧或录音断流。音频脉冲试验另用 measure.py，结果只代表注入测试信号。
7. tests/365/ledger.csv 从 8 份前两阶段材料保留 8,587 个索引行，包括标题、参考、分句和重复要求。未重新核实的行保留前期状态。第三阶段规范不在本批次验收范围中。

## 仍未通过的整体验收

实时实况的真动态预录、单摄带声长录、真实多摄、多镜头和成片几何色差验收均未关闭。相机 UI 与专业操控仍有未逐条核实内容。光谱冲印、独立相纸、片边联动及十项网页专项也尚未全部完成。网页模拟输入和离线数学一致性不能替代真实站点、硬件采集和外部独立校准。需先完成第一阶段，再做 Compositor 及自主相机成像专项。
