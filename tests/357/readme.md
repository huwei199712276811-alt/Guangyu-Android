# 光屿调色 3.4.8 beta.6 第一阶段研发记录

这里的 356 和 357 是测试批次。应用包名 studio.lut.guangyu.beta，版本码仍为 34806。当前工程是第一次序中的音视频修复分支，未完成总验收。禁止把测试包当正式交付。第二阶段和第三阶段未进入。

## 基线和变更

- tests/354/input.log、inheritance.csv 和 tests/355/source-hashes.log 记录 Beta 5、相机恢复包及音视频恢复包等输入的哈希与归档核对。首次恢复的 Stage1-Source.zip 哈希为 ca041510ff15d0665191e99b243578a7eb3e246cde48dba5e57e62a477065e0e。原快照与当时保存的 APK 之间有时间差。补回 AAC 检测后，tests/356/compare.log 的 43 个非签名文件与保存的当时版本逐字节一致。这不是当前修订后的 APK。
- tests/357/changed.csv 为对上述工程快照的文件级差异，主源码使用 java/。tests/356/verified-source 及 tests/357/before 是历史副本，不参与编译。
- 356 批次修正实况启动、快门和取消次序，预览断供超过 300 ms 避免沿用已就绪状态，初始预缓冲超时 12 秒后提示重试。MovieFile352 在跳过尾部填充数据时保留编码器 EOS 判断。录音使用不同机型运行时探测结果，按已验证的整帧 AAC 编码延迟校正，未能探测的设备不写入固定 2048。
- 357 批次在 LightCamera 中只合并同一取景通道的待发预览状态，发布时再次核对会话与请求序号。拍摄结果、JPEG 匹配与编码帧不合并。AudioClock354、MovieFile352、LiveSound354 统一申请单声道 48 kHz PCM16 的录音缓冲区，取 192000 字节和系统最小值四倍中的较大值。选择 2 秒是为覆盖 356 批次观察到的约 840 ms 调度迟滞并保留余量。实际容量由系统返回。录像每次仍最多读取 2048 帧，实况 1024 帧。实况录音线程设置音频优先级。已丢失的信号不能通过加大缓冲复原。
- tests/357/current.sha256 是本批次编译产物哈希。build.log 包含包名、版本、ABI 和验签输出。私钥不随源码分发，换用不同签名无法覆盖旧版。

## 证据和边界

- tests/357/ledger.csv 保留 8 份第一、二阶段文本中的 8587 条索引，包含标题和重复条款。2373 条按行号、分句、正文三项精确继承已有核对内容。仅列出相关测试的行不能算逐条通过。第三阶段 TXT 不计入该表。没有宣称已逐字复核全部历史指令。
- tests/354/final-regression.log、tests/348/status、tests/354/check*.log、tests/357/host.log 与 extra.log 记录主机回归和模拟桥接。26 组主机测试通过，475 条追踪记录可读取。测试了 1024 和 2048 帧两种读取尺寸下 100、683、840、1500 和 1950 ms 的积压消化，以及真实缺少 200 ms 时钟样本的模拟。不能外推到手机录音。
- 356 录像与实况 AAC 测试分别见 tests/354/markers 和 tests/356/live-audio。给编码器注入的测试脉冲位于 9600、24960、36480 采样点，对应 25 fps 的第 5、13、19 帧（从 0 起）。两次解码的偏移均为 0 ms，音轨时长减视频时长均为 −10.667 ms。不是环境声音实录。
- 356 批次实况 Camera2 测试超时，只有未完成元数据。录像及抓拍用独立测试 Activity 调用相机实现。两条视频 38 帧配对，最大时间戳偏差 0 ms，最长帧间隔 2104.57 ms。独立 640×480 JPEG 的传感器时间与 JPEG 时间一致，保存 27531 ms。虚拟麦克风 7 处缺口合计 15200 个样本，音轨尾差 −11.333 ms，已记录静音补位。包时间戳连续不能证明采集连续。
- 在 API 35 x86_64 单核、无硬件加速、SwiftShader、虚拟输入的模拟器上，356 安装由 34804 升至 34806，安装文件摘要匹配。最简标题 WebView 与应用主界面都在 libwebviewchromium.so 的 0x17971cc 触发 SIGTRAP。编辑器未正常打开。截图和崩溃记录在 tests/356/control。模拟器还出现系统界面无响应，不能据此推断小米手机表现。
- 网页专项的模拟上传、暂存、Photopea 通信和下载恢复测试见 tests/357 下 check71web、check73web、transfer 的日志。五个实站探测均 ERR_EMPTY_RESPONSE，见 sites.log。未实测账号、跨平台搜索结果、真站上传和设备性能。
- tests/356 下的 materials.csv 从 assets/lab/materials.bin 逐条对照 darkroom 的输入原文，包含 132 个区块，fields.csv 记录 8820 个字段。parameters.csv 为 140 项程序参数，defaults.csv 为 639 组引擎初始值，均非实机校准数据。spectral.log 记录本机 C++ 与 WASM 的 17496 个数值比较和 639 组兼容组合，print-boundaries.csv 中 4180 条通过，203 条正片旁路、90 条黑白旁路。tests/357/checkPrint354.log 验证 7 次参数变化及提交重开。尚缺独立物理参考、设备原生链及独立相纸逐项验收。

## 复现

在副本工程根目录执行。准备 Android SDK 35、完整 JDK、项目所需 Java 依赖、签名配置、Python、NumPy、Pillow、Playwright 和 Chromium、Node、g++、FFmpeg 与 ffprobe。完整历史回归还需按 tests/354/resume.sh 放置旧版基准与片边参考，配置项目构建环境中的 BUILD_TOOLS、ANDROID_JAR、CHROME 等变量。使用自己的签名时请另存哈希和证书，勿把测试输出与原记录混合。请先保留此目录备份，部分脚本会覆盖日志。

```bash
bash build.sh
bash tests/354/full.sh
bash tests/356/spectral.sh
bash tests/357/host.sh
python tests/357/check-capture.py tests/356/manual
python tests/354/audio-check.py tests/356/mux
python tests/354/markers/measure.py
python tests/356/live-audio/measure.py
```

tests/357/replay.sh 是模拟器重跑顺序，需当前构建与哈希匹配，使用独立的可清理模拟器。脚本安装或替换测试应用并清理模拟器日志。每项的原始输出保留在相应目录，聚合脚本未整套重跑。verifyMovie354.py 退出码 2 代表存在警告。真实摄像头并发、持续帧率、热稳定性、小米相册识别、真实声画同步与完整交互仍待实测。

## 357 批次实测

- 实况预览在本模拟器仍未满足连续帧要求，12 秒后提示失败。测试在 25 秒时调用静态快门。live/result.log 验证独立 640×480 JPEG、元数据和合成封面，保存耗时 8830 ms。动态文件未生成。静态回退验证通过，完整实况未通过。
- manual/result.log 与 verify.json 显示单摄取景 160×120，录像和渲染各 120×160，目标 15 fps，36 对实际帧配对峰值偏差为 0 ms。最长间隔 1076.91 ms，校验程序返回 2，流畅度不合格。标记抽帧各 120×160，独立硬件接口 JPEG 为 640×480，相机时间戳一致，保存用时 5671 ms。录像停止后收到 idle。相机测试通过独立 Activity 替换网页桥接，不能用作正式编辑器联调结果。
- mux.csv 和 audio.log 记录模拟器 AVC 静音与 HEVC 有声各 20 帧。AAC 单声道 48 kHz 共 333 包，音频起点 0，音轨比视频短 15.9 ms，239 次时钟读取未检出回退或采集缺口。该次观测最大迟滞约 298 ms，和 356 负载不同。编码探针主动在输入帧之间休眠 165 ms，不用于帧率验收。
- 合成的 1 至 4 路源和渲染文件分别完成 25 帧一致性校验，缺失 C 轨反例正确拦截，见 multi.log。并发设备测试与合成文件测试不能互相替代。
- parallel/ 使用实际 Android EGL、四路独立图案和一幅四分区图案驱动五个 SurfaceEncoder352、MovieFile352 实例。五份 AVC 各 12 帧，配对偏差 0 ms。四分区与对应源中心区的最大 RGB 码值差为 2。共耗时 7105 ms，使用程序指定的等间距时间戳。此项没有调用四颗摄像头，也没有验证实时合成吞吐量。
- motion/ 以 FFmpeg 生成的 25 fps 输入、跨越 PCM 环形缓冲区末端的三个脉冲和此前模拟器独立拍摄的 JPEG 测试 MotionRing354.window、LiveSound354.slice/encode、Live354.write/pack。曝光前 1.60 秒、曝光后 1.52 秒，共 79 帧。脉冲与第 8、40、73 帧的偏移为 0 ms，尾差 −2.667 ms。已验证封面像素、XMP 时间、MP4 长度和全部尾随字节。此项使用合成信号与另取的封面，不代表同一快门获得了实况。
- 357 的覆盖安装成功，control/installed.sha256 与 current.sha256 相同，签名方案 v3。多次模拟器测试中，首次卸载未安装过的独立测试程序可能返回 DELETE_FAILED_INTERNAL_ERROR，实际安装结果查看紧接的安装输出。内部标注为 357 的源码和测试采用 34806 版，不代表新的正式发布版。
- stall/ 的受控对照在测试副本给麦克风读取线程加一次 1100 ms 暂停。实际旧组暂停 1103.86 ms，容量 32768 帧，捕获缺少 16618 帧，约 346.21 ms。新组暂停 1100.99 ms，容量 96000 帧，未记录缺口。两者编码包均无断点。首次 FFmpeg 默认输出时间基产生 DTS 警告，保留 first-check.log。逐轨检查原文件 PTS 和 DTS 严格递增，并按原视频 1/90000 时间基完整解码后没有该警告。见 result.log。该对照验证单次读取停顿，不代表长期录音、真实扬声器或设备同步。
- clean-build.log 与 clean-files.log 来自全量归档在临时空目录的重建，43 项非签名内容逐字节一致，签名证书相同，APK 容器的 SHA-256 不同。归档后续只补测试和记录。可用 bash tests/357/clean-verify.sh 加本次源码 ZIP 路径复测，需要配置 GUANGYU_KEY_DIR。
