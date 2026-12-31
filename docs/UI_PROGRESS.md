# 光屿调色 · UI 轨进度

本文档是 UI 轨的可恢复检查点。Codex 的 Stage 1 AV 进度仍以 `PROGRESS.md` / `TASK.md` 为准，请勿把本文件的状态写进那些文档。

## 当前检查点

| 项 | 值 |
|---|---|
| 轨道 | UI 控制面板与微交互 |
| 分支 | `cursor/ui-l1-glass-tokens-65d9` |
| 基线 | `main` @ `7d30544c3f64bdfea8e6b7f63087dc3c4e4e8714` |
| 当前阶段 | **L1 已实现，待 L2** |
| 计划 | [`docs/UI_ITERATION_PLAN.md`](UI_ITERATION_PLAN.md) |

提交哈希见文末「提交」一节；若该节仍写着待填写，以 `git log -1 --oneline` 为准。

## 任务清单

### L1 · Design Tokens + Guardrails + 编辑模式面板与微交互

- [x] 新增 `studio/ui-next.css`、`studio/ui-next.js`
- [x] `studio/assemble.py` 在 `glass345` 之后注入最终呈现层，并重新生成 `studio/assets/index.html`
- [x] `#settings345` 底部增加可折叠「体验实验室」，不改既有环境与玻璃设置
- [x] 总开关「启用新版 UI 动效与玻璃面板」默认开启，关闭后回退视觉覆盖
- [x] 独立 `localStorage` 键 `uiNext.prefs`，不写入工程 / 配方 / LUT
- [x] WCAG AA+ 深浅色令牌、发丝边、统一圆角、`tabular-nums`、主触控热区
- [x] 编辑器 `#dock32` 悬浮玻璃胶囊外观，保持 `--dock61` 高度，不插入额外子节点
- [x] 编辑面板分组卡片呈现；照片 / 画布 / LUT 像素 / 直方图不加玻璃滤镜
- [x] `#job32` 仅用 transform/opacity 过渡，保留原文案与取消按钮
- [x] `#divider` / `#split` 50% 中点视觉提示，不吸附实际值
- [x] 120Hz 红线：列表无逐卡模糊；空闲编辑器最多 2 个固定容器 ≤12px 模糊
- [x] 兼容「恢复原版外观」、`old75`、`prefers-reduced-motion`、`Environment345.flags()`
- [x] `studio/tests/ui-next/check_l1.py`

### L2 · 相机模式与相册呈现层

- [ ] 相机模式面板 / 拍摄条对齐 L1 令牌
- [ ] 相册与片段列表呈现层
- [ ] 继续禁止改 `place()`、`#stage344`、拍摄缓冲与按钮文案

### L3 · 原生分层反馈

- [ ] `FeedbackUI` 触觉
- [ ] 可选音效
- [ ] 空闲陀螺仪边缘高光
- [ ] 热 / 电量立即降级

## 本轮新增 / 修改的文件

新增：

- `docs/UI_ITERATION_PLAN.md`
- `docs/UI_PROGRESS.md`
- `studio/ui-next.css`
- `studio/ui-next.js`
- `studio/tests/ui-next/check_l1.py`

修改：

- `studio/assemble.py`（仅末尾 UI-NEXT 注入）
- `studio/assets/index.html`（仅由 `python3 studio/assemble.py` 生成）

未修改（Codex / Stage 1 边界）：

- `PROGRESS.md`、`TASK.md`、`AGENTS.md`、`evidence/requirements.csv`
- `studio/java/LightCamera.java`、`MovieSession352.java`、`MovieFile352.java`、`Live354.java`
- `#stage344` 布局与 `place()` 逻辑
- 既有 `#settings345` 设置项与默认值

## 验证命令与结果

环境说明：本机无 `python` 命令，主机脚本通过临时 `python` → `python3` 垫片执行。UI 浏览器测试在临时副本中运行，避免覆盖仓库内历史截图。本环境 `hardwareConcurrency=4`，既有 `low76` 会加上 `solid345` / `still345`，因此本机默认关闭实时模糊与部分动效，这是原逻辑，不是 L1 新开关。

| 命令 | 结果 |
|---|---|
| `python3 studio/assemble.py` | **PASS**。连续两次生成的 `studio/assets/index.html` SHA-256 均为 `dc05a2360108d38cf4260d5dcb5b329c397eed51bf92a876ba3aaca77d0455b2` |
| `python3 studio/tests/ui-next/check_l1.py` | **PASS**。注入顺序、总开关、独立存储键、对比度、列表模糊禁令、关键 DOM / bridge、GPL 声明、体积 15769 字节 |
| `PATH=… bash tools/test.sh host` | **PASS**（脚本结束语：`Host checks finished. Recorded failures still require review.`）。含 366/367 主机检查、RateTest、pin、measure。历史慢快门 / 零采样问题仍在，与本 UI 轨无关 |
| `bash tools/test.sh ui` | **SKIP**。缺少 `studio/build/Guangyu-3.4.8-beta.6.apk`，脚本退出：`Need an absolute APK path for ui` |
| 临时副本 `python3 studio/check345ui.py` | **PASS**（`menus 9 105`） |
| 临时副本 `python3 studio/check75bindings.py` | **PASS**（9 组工具、105 个命令、6 个编辑页） |
| 临时副本 Playwright 运行时抽检 | **PASS**。总开关、独立存储、恢复原版外观、既有 6 个 settings 字段名、分隔线值不被改写 |
| `python3 tools/check.py --full` | **FAIL（预期）**。`evidence/baseline.sha256` 仍记录基线 `studio/assemble.py`。UI 轨按约定不改该快照 |

对比度（不透明令牌，均 ≥ 7）：

- 深色主文 15.39 / 次文 10.03 / 选中胶囊 13.76
- 浅色主文 14.91 / 次文 7.78 / 选中胶囊 8.09
- 90% 表面叠极端底色仍 ≥ 4.5；浅色次文最差约 6.21

未做：真机 120Hz、热降级、APK 打包、相机实况。L1 不宣称这些通过。

## 已知边界

- 新版视觉只在 `html.g345` 且总开关开启时生效。「恢复原版外观」会去掉 `g345`，UI-NEXT 同步退出。
- `body.old75` 保留原工具栏结构；九宫格胶囊外观不覆盖旧工具栏。
- 体验实验室控件在 `glass345.js` 捕获 `#settings345` 字段之后挂载，因此不会写入 `ui345.ui`。
- 本轨不更新 `evidence/baseline.sha256`。Codex 若运行 `tools/check.py`，需把 UI 文件的哈希差异视为 UI 轨改动，而不是回滚理由。
- 若 Codex 修改 `studio/assemble.py`，必须保留文件末尾 `UI-NEXT` 注入，且位于 `glass345` 之后。

## Next Resume Point (L2)

从这里继续，不要重做 L1：

1. 阅读 `docs/UI_ITERATION_PLAN.md` 第 3 节 L2 与第 2 节硬约束。
2. 确认当前分支是 UI 轨分支，不要在 `stage1/av367` 上直接改相机逻辑。
3. 只扩展呈现层：相机面板、拍摄条、相册 / 片段列表，对齐 L1 令牌与 120Hz 红线。
4. 禁止改 `place()`、`#stage344`、按钮文案、`groupName348()` 匹配文本、拍摄 / 录像 / Live Photo 缓冲。
5. 继续把前端改动放在 `studio/` 源文件，运行 `python3 studio/assemble.py`，再跑 `python3 studio/tests/ui-next/check_l1.py`。可为 L2 新增 `check_l2.py`，不要改 Codex 的 `PROGRESS.md`。
6. 完成后更新本文件的清单、文件列表、测试结果和下一恢复点（L3）。

## 提交

- L1 实现提交：`d8deeffc9e0ea79772a24e50b903b6e8356731b0`
- 当前已推送检查点：`530b2330bfdf3b2be58c2e68559f181ffe115bd8`
- 若本文件随后仅更新哈希行，以 `git rev-parse HEAD` 为准
