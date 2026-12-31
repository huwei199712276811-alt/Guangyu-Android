# 光屿调色 · UI 轨进度

本文档是 UI 轨的可恢复检查点。Codex 的 Stage 1 AV 进度仍以 `PROGRESS.md` / `TASK.md` 为准，请勿把本文件的状态写进那些文档。

## 当前检查点

| 项 | 值 |
|---|---|
| 轨道 | UI 全应用呈现与微交互 |
| 分支 | `cursor/ui-l1-glass-tokens-65d9` |
| 基线 | `main` @ `7d30544c3f64bdfea8e6b7f63087dc3c4e4e8714` |
| 当前阶段 | **L1 已按“零新增控件 + 全界面动效”修订，待 L2 打磨** |
| 计划 | [`docs/UI_ITERATION_PLAN.md`](UI_ITERATION_PLAN.md) |
| PR | https://github.com/huwei199712276811-alt/Guangyu-Android/pull/1 |

## 任务清单

### L1 · 全应用纯动效呈现层

- [x] 新增 `studio/ui-next.css`、`studio/ui-next.js`，由 `assemble.py` 在 `glass345` 之后注入
- [x] **不新增任何设置/控件**。已移除「体验实验室」、总开关、滑杆和 `uiNext.prefs`
- [x] 自动降级只走既有机制：恢复原版外观、`old75`、`prefers-reduced-motion`、`Environment345.flags()`、`solid345`、`still345`、`busy345`、`working`
- [x] 首页按压、入场位移、轻触高光
- [x] 编辑 / 暗房 / 图层 / 蒙版 / 素材 / 片边 / 弹窗：滑动胶囊、面板过渡、状态胶囊、滑杆与分隔线中点提示
- [x] 相机 / 相册 / 录像记录：呈现层动效；不改 `#stage344`、`place()`、快门长按、480ms Live 长按、`track351()`
- [x] 120Hz 红线：列表无逐卡模糊；相机/重任务关闭实时模糊；CSS+JS ≤ 100 KB
- [x] `studio/tests/ui-next/check_l1.py` 改为核验“无新增设置 + 全界面覆盖”

### L2 · 呈现层打磨

- [ ] 真机观感与 120Hz 复测
- [ ] 继续禁止改 `place()`、`#stage344`、拍摄缓冲与按钮文案

### L3 · 原生分层反馈

- [ ] `FeedbackUI` 触觉
- [ ] 可选音效
- [ ] 空闲陀螺仪边缘高光
- [ ] 热 / 电量立即降级

## 本轮修改的文件

- `docs/UI_ITERATION_PLAN.md`
- `docs/UI_PROGRESS.md`
- `studio/ui-next.css`
- `studio/ui-next.js`
- `studio/tests/ui-next/check_l1.py`
- `studio/assets/index.html`（仅由 `python3 studio/assemble.py` 生成）

未修改：`PROGRESS.md`、`TASK.md`、`AGENTS.md`、`evidence/requirements.csv`、Stage 1 AV Java、`#settings345` 既有设置。

## 验证命令与结果

环境说明：本机无 `python`，主机脚本通过临时垫片执行。UI / 相机测试在临时副本运行。本环境 `hardwareConcurrency=4`，既有 `low76` 会加上 `solid345` / `still345`，因此本机默认关闭实时模糊与部分动效。

| 命令 | 结果 |
|---|---|
| `python3 studio/assemble.py` | **PASS**。`studio/assets/index.html` SHA-256 `3eb55fa75f5e62f8c0b0aaff0651ad61877e7d79a01ce273ba1c1ca61a4921b0` |
| `python3 studio/tests/ui-next/check_l1.py` | **PASS**。无体验实验室 / 无 `uiNext.prefs`；全界面选择器覆盖；对比度；列表模糊禁令；体积 16697 字节 |
| `PATH=… bash tools/test.sh host` | **PASS**（`Host checks finished. Recorded failures still require review.`） |
| `bash tools/test.sh ui` | **SKIP**。缺少 APK：`Need an absolute APK path for ui` |
| 临时副本 `check345ui.py` | **PASS**（`menus 9 105`） |
| 临时副本 `check75bindings.py` | **PASS** |
| 临时副本 `check348ui.py` | **PASS**（模拟相机；`#stage344` 边界由该脚本打印，双摄/画中画流程通过） |
| 临时副本运行时抽检 | **PASS**。无 `#labNext`；`#settings345` 仍为 6 个原字段；恢复原版外观会去掉 `uiNext` |
| `python3 tools/check.py --full` | **FAIL（预期）**。未改 Codex 基线哈希 |

对比度（不透明令牌，均 ≥ 7）：深色 15.39 / 10.03 / 13.76；浅色 14.91 / 7.78 / 8.09。90% 表面叠极端底色仍 ≥ 4.5。

未做：真机 120Hz、热降级、APK 打包、相机实况。

## 已知边界

- 新版视觉只在既有 `html.g345` 下生效。
- `body.old75` 保留原工具栏结构。
- 滑动胶囊使用伪元素，不向 `#dock32` / `#editTabs` / `#tabs37` / `#categories347` 插入子节点。
- 本轨不更新 `evidence/baseline.sha256`。
- 若 Codex 修改 `studio/assemble.py`，必须保留末尾 `UI-NEXT` 注入。

## Next Resume Point (L2)

1. 阅读 `docs/UI_ITERATION_PLAN.md` 的 L2 与硬约束。
2. 不要重做 L1，不要把「体验实验室」加回来。
3. 只打磨呈现与真机 120Hz，不新增控件。
4. 禁止改 `place()`、`#stage344`、按钮文案、`groupName348()`、拍摄 / 录像 / Live Photo。
5. 改 `studio/` 源文件后运行 `python3 studio/assemble.py` 与 `python3 studio/tests/ui-next/check_l1.py`。
6. 更新本文件清单、测试结果和下一恢复点（L3）。不要改 Codex 的 `PROGRESS.md`。

## 提交

- L1 全界面修订提交：`d27015db623b68b07e028777e088f734ee47989f`
- 若随后仅补记哈希，以 `git rev-parse HEAD` 为准。
