# 光屿调色 ｜ 第一阶段录像与实况续做

请在这个 Codex 云端任务内用中文持续记录可核实的进度。先核对工作区是否存在 AGENTS.md、PROGRESS.md、studio/java/MovieFile352.java、studio/tests/365/slow/manual、evidence/requirements.csv 和 reference/ 第三阶段原文。若文件没有随任务进入，明确报告缺失，不能从空目录重写应用或宣称迁移成功。

先运行 git status -sb、git log -3 --oneline、python tools/check.py --full。按本工程 AGENTS.md 执行。首个进度更新请列出当前分支与提交、已有工程的核验结果，分开汇报已经通过、部分实现、测试失败、未验证和暂未进入的项目。再运行 bash tools/test.sh host，核对历史证据并从实际中断处继续修改代码和复测。

当前从 AV367 接续。先读 studio/tests/365/slow/validate.log、short/manual/events.log、live/events.log、control/ 下两个渲染器崩溃日志，以及 studio/tests/366 和 367 的 README.md。重新用当前代码构建测试探针。重点处理未收到首帧、长帧间隔、长零采样、录像 JPEG 迟到写盘、实况连续缓冲及真实分路同步。分别保留新旧批次证据，音频首尾差不能替代内容同步。后续严格按照三个阶段制作。每次完成一组实质修改或复测后更新 PROGRESS.md 并在同一云端任务中报告。未完成时不要交付最终版。
