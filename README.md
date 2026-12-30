# 光屿调色 · Codex 工程

打开本目录即可看到 [进度](PROGRESS.md)、[续做任务](TASK.md)、[执行约束](AGENTS.md) 和 [逐条索引](evidence/requirements.csv)。这是第一阶段开发工程，未完成三阶段交付。当前本地分支 stage1/av367，未配置远端。移动端是否可见取决于当前账号的云任务，解压文件本身不会创建云任务。

## 工作目录

- studio/ 保存完整工程、脚本、测试、样片和日志。studio/build/old.html 是参与构建的历史输入，不能清空。最新源码以工作树为准。旧 README 及测试报告只说明当时的状态。
- studio/tests/360/requirements/ 保存前两阶段的八份文件。reference/ 保存第三阶段原文。原文、历史条款和新版执行顺序共同保留，第三阶段未提前实施。
- evidence/ 保存本次编译、验签、复测、条款跟踪和文件校验记录。行号索引包含重复要求、标题、参考资料。早期记录不会因新构建成功自动变成通过。
- history/archives.csv 列出 24 份历史归档及对应 Git 标签。history/members.csv 提供 16,952 个文件条目的 SHA-256、路径与 Git 对象。两个指定的 34805 恢复 ZIP 另存原件。其余归档保留解压后的文件内容，未保留 ZIP 时间戳与压缩参数。Git 历史由有效快照重建，不代表原开发者历史提交时间。可用 git ls-tree -r history/34806-AV366-delta 查看旧增量，或用 git archive 导出至独立目录。增量标签不能独立编译，不要覆盖工作树。
- 历史目录 history/ 标签与当前工作树独立。baseline/av360、snapshot/av367 为导入前后的完整工程标签，git diff baseline/av360 snapshot/av367 -- studio/java 可查看源码差异。

## 恢复和测试

保留解压得到的 .git 隐藏目录。先在此目录执行以下命令。建议在 Linux 或 WSL 中操作，使用 UTF-8。若仅需检查交接数据，Python 3.9+ 和 Git 即可。

```bash
git status -sb
git log -3 --oneline
python tools/check.py --full
bash tools/test.sh host
```

主机抽测需要 JDK、NumPy、FFmpeg 和 ffprobe。测试在临时副本执行。host 使用既有样片，不能证明真机采集已通过。完整历史回归另需将 Guangyu-Codex-LegacyTests.zip 解压到与主包相同的父目录，使两个同名 Guangyu-Codex 目录合并。里面只有 3.4.7 源码、3.4.7 APK 和 Beta 3、Beta 4 对照 APK。它们不是本次发布安装包，不要安装。运行 python tools/check.py --legacy 核对四项输入。

Android 构建使用 Android SDK 35、Build Tools 35、JDK、Python、zip、unzip。完整回归还使用 Node.js、Pillow、NumPy、Playwright 与 Chromium 等。按 studio/tests/365/reproduction.md 设置 ANDROID_HOME、BUILD_TOOLS、ANDROID_JAR、CHROME、GUANGYU_KEY_DIR 等路径。签名目录必须在工程外。没有打包任何签名私钥、口令、账号会话、SDK、模拟器数据或外部服务登录状态。不要替换原密钥。不同环境应重新记录产物哈希。

- bash tools/test.sh build 在临时副本构建及验签，输出保存在 artifacts- 开头的独立目录。
- APK=/绝对路径/待测试包.apk bash tools/test.sh ui 检查实际打包资源，使用模拟回调。
- bash tools/test.sh full 在临时副本执行构建、整组主机回归与页面测试，需要上述旧版输入及外部签名配置。
- Android 设备探针必须从新源码重建。先阅读 studio/tests/366/probes.sh 和 device.sh 的安装行为，设备脚本会替换测试应用，可能覆盖同名旧记录。在隔离模拟器和新副本执行，并检查各日志，不能只看最终退出码。

如云环境只取得当前文件，缺失 .git 时应从完整主包重新恢复到独立目录。不要初始化空历史冒充迁移完成。用户未授权外发到其他仓库。
