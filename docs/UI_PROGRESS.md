# 光屿调色 · UI 轨进度

本文档是 UI 轨的可恢复检查点。Codex 的 Stage 1 AV 进度仍以 `PROGRESS.md` / `TASK.md` 为准，请勿把本文件的状态写进那些文档。

## 当前检查点

| 项 | 值 |
|---|---|
| 轨道 | UI 全应用呈现与微交互 |
| 分支 | `cursor/ui-l1-glass-tokens-65d9` |
| 基线 | `main` @ `7d30544c3f64bdfea8e6b7f63087dc3c4e4e8714` |
| 当前阶段 | **L2 已实现，待 L3** |
| 计划 | [`docs/UI_ITERATION_PLAN.md`](UI_ITERATION_PLAN.md) |
| PR | https://github.com/huwei199712276811-alt/Guangyu-Android/pull/1 |

## 任务清单

### L1 · 全应用纯动效呈现层

- [x] `studio/ui-next.css`、`studio/ui-next.js`，无新增设置/控件
- [x] 自动降级走既有机制
- [x] 全界面基础动效与 120Hz 红线

### L2 · 共享元素与相机/相册呈现加深

- [x] 共享元素过渡：相册 `review()`、LUT 卡片、对话框、首页进入编辑/相机；无来源时 240ms 淡入
- [x] 不延迟加载；保留点按导出与 480ms Live 长按
- [x] `studio/camera-ui-next.js` 只读观察层，由 `assemble.py` 注入
- [x] `#dial350` 上浮淡入与活动高光环；不绑到快门
- [x] `pickerMenu348()` / `#more348` 错落入场
- [x] `#focus344` 外环，不改坐标与 900/2400ms，不延迟 `track351()`
- [x] `#categories347` 仅用户切换时滑动，重复 `render()` 不重播
- [x] `#split348` 与滑杆 50% 中点提示，不吸附数值
- [x] `#tray344 .group348` 内嵌卡片，不改 `#stage344` / `place()`
- [x] 相册与 `showClips352()` 按压/展开，无逐卡模糊
- [x] `studio/tests/ui-next/check_l2.py`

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
- `studio/camera-ui-next.js`（新增）
- `studio/assemble.py`（仅末尾注入）
- `studio/tests/ui-next/check_l1.py`
- `studio/tests/ui-next/check_l2.py`（新增）
- `studio/assets/index.html`（仅 assemble 生成）

未修改：`PROGRESS.md`、`TASK.md`、`AGENTS.md`、`evidence/requirements.csv`、`camera344.js`、`camera350.js`、Stage 1 AV Java、`#settings345` 既有设置。

## 验证命令与结果

环境说明：本机无 `python`，主机脚本通过临时垫片执行。UI / 相机测试在临时副本运行。本环境 `hardwareConcurrency=4`，既有 `low76` 会加上 `solid345` / `still345`。

| 命令 | 结果 |
|---|---|
| `python3 studio/assemble.py` | **PASS**。`studio/assets/index.html` SHA-256 `e60771b843cd1119337254b33428a5e57d65c00420f6249bc366f74a718c1da6` |
| `python3 studio/tests/ui-next/check_l1.py` | **PASS**（合计 22321 字节） |
| `python3 studio/tests/ui-next/check_l2.py` | **PASS**（注入顺序、无新增控件、`place()`/`stage344`/快门/480ms 合同、无逐卡模糊、体积） |
| `PATH=… bash tools/test.sh host` | **PASS**（`Host checks finished. Recorded failures still require review.`） |
| `bash tools/test.sh ui` | **SKIP**。缺少 APK |
| 临时副本 `check345ui.py` | **PASS** |
| 临时副本 `check75bindings.py` | **PASS** |
| 临时副本 `check348ui.py` | **PASS**。`#stage344` 在 390×844 下 live 为 `390×633`，专业面板打开后为 `390×329.17`，与 L1 记录一致 |
| 临时副本 `check348gestures.py` | **PASS** |
| 临时副本 `check350.py` / `check350editor.py` / `check350pro.py` / `check350state.py` / `check350switch.py` | **PASS**。含拨盘松手确认/取消、快门拖出不拍 |
| 临时副本 `check351geometry.py` / `check351pro.py` / `check351restore.py` | **PASS**。含 eye-tracking 命令 |
| 临时副本 `check352.py` / `check352state.py` | **PASS**。多视口下 `#stage344` / 快门几何保持稳定 |
| `python3 tools/check.py --full` | **FAIL（预期）**。未改 Codex 基线哈希 |

未做：真机 120Hz、热降级、APK 打包、相机实况。

## 已知边界

- 共享元素飞层是临时 `aria-hidden` 呈现节点，动画结束后移除，不是控件。
- 不对 `#stage344` / `#deck344` 做 transform，避免 `place()` 读到变化后的边界。
- 本轨不更新 `evidence/baseline.sha256`。
- 若 Codex 修改 `studio/assemble.py`，必须保留 `ui-next` 与 `camera-ui-next` 注入。

## Next Resume Point (L3)

1. 阅读 `docs/UI_ITERATION_PLAN.md` 的 L3 与硬约束。
2. 不要重做 L1/L2，不要加回任何设置面板。
3. 只做原生分层反馈：触觉、可选音效、空闲陀螺仪边缘、热/电量立即降级。
4. 禁止改 `place()`、`#stage344`、按钮文案、拍摄 / 录像 / Live Photo、JS-bridge。
5. 改源文件后运行 assemble、`check_l1.py`、`check_l2.py`。
6. 更新本文件。不要改 Codex 的 `PROGRESS.md`。

## 提交

- L2 实现提交：`1aed8952bd0c5f15c2f56856b83fed75ba657c53`
- 若随后仅补记哈希，以 `git rev-parse HEAD` 为准。
