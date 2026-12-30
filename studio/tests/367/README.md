# AV367 麦克风输入记录

基于 AV366。包名 studio.lut.guangyu.beta，同版本号 34806。未完成第一阶段。仅以 tests/367/current.sha256 标识本次构建。

MovieFile352.capture 在成功入队后统计单声道 48 kHz PCM16 输入。已排除起始裁切、采集中断补位和编码器尾部填充。断点处重新计数。最长连续数字零、累计数字零、绝对峰值进入电影轨道元数据，录像记录页面按该条记录的采样率换算时长。统计是交给队列的输入，可能包含封装末端裁掉的部分。它不等同于最终 AAC 解码值，也不能由全零区段断定麦克风损坏。普通环境安静、模拟器无输入、系统静音及录音故障需分别确认。

运行 python tests/367/test.py 独立比较 Java 和 NumPy。运行 APK=build/Guangyu-3.4.8-beta.6.apk python tests/367/ui.py 验证打包页面对新旧元数据的展示。测试记录页使用模拟回调，数值来自 AV365 文件的解码样本及人工插入的缺口测试值。没有把模拟数值作为真实麦克风响应。见 tests/366/README.md 的 JPEG 修复及 tests/365/reproduction.md 的工程说明。
