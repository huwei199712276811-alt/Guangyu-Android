# 光屿调色 · UI 轨进度

本文档是 UI 轨的可恢复检查点。Codex 的 Stage 1 AV 进度仍以 `PROGRESS.md` / `TASK.md` 为准，请勿把本文件的状态写进那些文档。

## 当前检查点

| 项 | 值 |
|---|---|
| 轨道 | UI 全应用呈现与微交互 |
| 分支 | `cursor/ui-l1-glass-tokens-65d9` |
| 基线 | `main` @ `7d30544c3f64bdfea8e6b7f63087dc3c4e4e8714` |
| 当前阶段 | **L1 / L2 / L3 代码已落地，待真机验收** |
| 计划 | [`docs/UI_ITERATION_PLAN.md`](UI_ITERATION_PLAN.md) |
| PR | https://github.com/huwei199712276811-alt/Guangyu-Android/pull/1 |

## 任务清单

### L1 · 全应用纯动效呈现层

- [x] 全界面呈现与动效，无新增设置/控件

### L2 · 共享元素与相机/相册呈现加深

- [x] 共享元素过渡与 `camera-ui-next.js` 观察层

### L3 · 原生分层反馈

- [x] `FeedbackUI.java`：`tap` / `tick` / `confirm` / `warn`，UI 线程 `performHapticFeedback`
- [x] `MainActivity` 注册 `FeedbackUI`，生命周期内启停环境监听
- [x] `Environment345.flags()` 未改；新增 `snapshotUI()` 与 `window.uiNextEnv` 推送
- [x] 热/省电/内存/降低动效立即降级，恢复约 3 秒滞回
- [x] 相机模式避免与 `tick350()` / `pulse350()` 双重触觉
- [x] 未新增 `VIBRATE` 或其它权限，未改 `AndroidManifest.xml`
- [x] `studio/tests/ui-next/check_l3.py`
- [ ] 可选音效（本轮任务范围未要求，未做）
- [ ] 空闲陀螺仪边缘高光（本轮任务范围未要求，未做）
- [ ] 小米 14 Ultra 真机验收

## 本轮修改的文件

- `docs/UI_ITERATION_PLAN.md`
- `docs/UI_PROGRESS.md`
- `studio/java/FeedbackUI.java`（新增）
- `studio/java/Environment345.java`
- `studio/java/MainActivity.java`
- `studio/ui-next.js`
- `studio/camera-ui-next.js`
- `studio/tests/ui-next/check_l3.py`（新增）
- `studio/assets/index.html`（仅 assemble 生成）

未修改：`PROGRESS.md`、`TASK.md`、`AGENTS.md`、`evidence/requirements.csv`、`LightCamera.java`、`AndroidManifest.xml`、`camera344.js`、`camera350.js`。

## 验证命令与结果

| 命令 | 结果 |
|---|---|
| `python3 studio/assemble.py` | **PASS**。`studio/assets/index.html` SHA-256 `4987668d8390c8a1376459e34dbbc2ceb269af52c812082a0eb5540949a8fd61` |
| `python3 studio/tests/ui-next/check_l1.py` | **PASS**（合计 24576 字节） |
| `python3 studio/tests/ui-next/check_l2.py` | **PASS** |
| `python3 studio/tests/ui-next/check_l3.py` | **PASS** |
| `bash tools/test.sh host` | **PASS**（脚本仍提示历史失败需复核） |
| 临时副本 `check345ui.py` / `check75bindings.py` / `check348ui.py` / `check348gestures.py` | **PASS** |
| 临时副本 `check350pro.py` / `check350state.py` / `check351pro.py` / `check352.py` | **PASS** |
| `bash tools/test.sh ui` | **SKIP**。缺少 APK |
| Android `javac` + SDK | **SKIP**。本 VM 无 `android.jar` / Android SDK。已做括号配对、白名单、权限与 `flags()` 静态核对 |
| `python3 tools/check.py --full` | **FAIL（预期）**。未改 Codex 基线哈希 |

`check348ui.py` 中 `#stage344` 在 390×844 下 live 仍为 `390×633`。

## Real-Device Verification Checklist (Xiaomi 14 Ultra)

在用户真机上逐项确认，未勾选前不得宣称 L3 真机通过：

- [ ] 安装本分支构建包后，系统触感开启时：编辑页切换 dock / 标签有轻触反馈
- [ ] 滑杆经过大档或 50% 分隔线时有节拍反馈，且无明显连震
- [ ] 保存完成或对焦锁定后有确认反馈；首次错误/未授权有警告反馈
- [ ] 系统关闭触感后，上述反馈全部静默
- [ ] 相机模式拨盘、滑杆、分类切换不与原有 `tick350()` 叠成双震
- [ ] 打开省电或设备升温到中等热状态后，装饰动效立即停止
- [ ] 热/省电恢复后约 3 秒才恢复装饰动效，过程中不闪烁
- [ ] 低内存 `onTrimMemory` 后装饰动效降级，且原有 `trim75()` 仍执行
- [ ] 快门长按、Live Photo 480ms 长按、相册点按导出、`#stage344` 构图与 L2 一致
- [ ] 无新增权限弹窗，无新增设置项

## Codex 交接

- UI 轨已完成 L1–L3 代码与主机/浏览器回归。真机项见上一节。
- Codex 若改 `MainActivity.java` 或 `Environment345.java`，请保留 `FeedbackUI` 注册、`flags()` 原实现、`snapshotUI()`、热/省电监听和 `trim75()`。
- 不要把本进度写入 `PROGRESS.md`。
- 可选音效与陀螺仪边缘未做，后续若做仍须零权限、零新控件。

## 提交

- L3 实现提交：`73708716a05d9132369f6ffd1be3b956f5293fa5`
- 若随后仅补记哈希，以 `git rev-parse HEAD` 为准。
