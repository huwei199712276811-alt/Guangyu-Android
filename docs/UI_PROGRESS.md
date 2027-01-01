# 光屿调色 · UI 轨进度

本文档是 UI 轨的可恢复检查点。Codex 的 Stage 1 AV 进度仍以 `PROGRESS.md` / `TASK.md` 为准，请勿把本文件的状态写进那些文档。

## 当前检查点

| 项 | 值 |
|---|---|
| 轨道 | UI 全应用呈现与微交互 |
| 分支 | `cursor/ui-l1-glass-tokens-65d9` |
| 基线 | `main` @ `7d30544c3f64bdfea8e6b7f63087dc3c4e4e8714` |
| 当前阶段 | **L1 / L2 / L3（含剩余两项：编辑态点击音、空闲编辑态陀螺仪边缘高光）代码已落地，Java 已实际编译，待真机验收** |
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
- [x] 可选音效：`FeedbackUI.click()` → `View.playSoundEffect(SoundEffectConstants.CLICK)`，仅非相机、空闲、未降级的首页/编辑按钮点按；不碰音频焦点
- [x] 空闲编辑态陀螺仪边缘高光：`Environment345.setTiltWanted()` + `TYPE_ROTATION_VECTOR`，1.5° 死区、55ms 节流，`window.uiNextTilt(x,y)` 只移动 `.uiNextRim` 的 `transform`
- [ ] 小米 14 Ultra 真机验收

## L3 收尾（本轮）

### 修改的文件

- `studio/java/FeedbackUI.java`：新增 `click()`，UI 线程 `playSoundEffect(CLICK)`，80ms 节流；播放前由原生再查页面是否处于 `cam344`、存在 `recordTime352`、`solid345`/`still345`/`busy345`/`working`、`old75`、非 `g345` 或页面隐藏，命中则静默。
- `studio/java/Environment345.java`：新增独立旋转矢量监听、`setTiltWanted(boolean)`、1.5° 死区、55ms 采样与回调节流、`window.uiNextTilt` 推送；`start()`/`stop()`/`close()`、温控、省电、`noteMemory()` 都会重新判断并在不满足时注销。`flags()` 未改。
- `studio/ui-next.js`：`clickSound()` 守卫；`editorIdle()`/`syncTilt()` 只在空闲编辑标签请求陀螺仪；`window.uiNextTilt` 更新 `.uiNextRim`；并修复 L1 扩展（`d27015d`）引入的缺陷：状态胶囊 `pulse()` 写入 `uiNext-morph` 会再次触发监听 `class` 的子树 MutationObserver，形成微任务死循环，导致点 `#shot344` 进入相机后页面卡死。现在 `pulse()` 期间置 `pulsing`，并延后到微任务之后清除，观察器忽略自身写入。
- `studio/ui-next.css`：`.uiNextRim` 装饰层（挂在 `<html>`，不进入 `body` 子节点；`pointer-events:none`；只改 `transform`；相机/降级时隐藏）。
- `studio/tests/ui-next/check_l3.py`：新增点击音与陀螺仪边缘的守卫断言。
- `studio/assets/index.html`：仅由 `assemble.py` 重新生成。
- `docs/UI_ITERATION_PLAN.md`、`docs/UI_PROGRESS.md`。

未修改：`PROGRESS.md`、`TASK.md`、`AGENTS.md`、`evidence/requirements.csv`、`evidence/baseline.sha256`、`AndroidManifest.xml`、`LightCamera.java`、`MainActivity.java`、`camera344.js`、`camera350.js`。

### 验证

| 命令 | 结果 |
|---|---|
| `python3 studio/assemble.py` | **PASS** |
| `python3 studio/tests/ui-next/check_l1.py` | **PASS** |
| `python3 studio/tests/ui-next/check_l2.py` | **PASS** |
| `python3 studio/tests/ui-next/check_l3.py` | **PASS**（ui-next 三文件合计 27812 字节） |
| `bash tools/test.sh host` | **PASS**（脚本仍提示历史失败需复核） |
| 临时副本 `check345ui.py` / `check75bindings.py` / `check348ui.py` / `check348gestures.py` / `check350.py` / `check350editor.py` / `check350pro.py` / `check350state.py` / `check350switch.py` / `check351geometry.py` / `check351pro.py` / `check351restore.py` / `check352.py` / `check352state.py` | **PASS**（修复死循环后；修复前这些脚本在点击 `#shot344` 时超时） |
| `check348ui.py` 中 `#stage344` 390×844 | `390×633`，与此前一致 |
| `javac -source 8 -target 8`（OpenJDK 21，`android-35/android.jar` + onnxruntime classes.jar + aapt2 生成代码），编译全部 `studio/java/*.java` | **PASS**，86 个 class，仅有既有的 deprecated 提示 |
| `d8 --min-api 28` | **PASS**，生成 `classes.dex` |
| 完整 APK（`studio/build.sh`） | **未生成**：本机没有原 Beta 签名目录 `.guangyu-signing`，`build.sh` 会以 42 退出；未制作替代签名包 |
| 浏览器冒烟（Playwright + Chrome，模拟桥） | 编辑态 dock 点按触发 `FeedbackUI.click` 1 次；进入编辑后 `setTiltWanted(true)`；`uiNextTilt(0.5,-0.5)` 后 `.uiNextRim` 以 `translate3d` 偏移；加 `cam344` 后 `setTiltWanted(false)`、边缘隐藏、点按不再触发 click；无页面错误 |
| `bash tools/test.sh ui` | **SKIP**，没有 APK |
| `python3 tools/check.py --full` | **FAIL（预期）**，UI 轨不改 Codex 基线哈希 |

### Next Resume Point

- 代码侧 L1–L3 与两项 L3 收尾均已提交。下一步是用授权签名构建隔离测试包，并按下方清单在小米 14 Ultra 上验收；另加：系统开启“触摸提示音”时编辑页点按有轻响、关闭时静音、相机/录像期间无点击音；空闲编辑页倾斜手机时底栏边缘高光轻微移动，进入相机、录像、后台、省电或发热后停止。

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
- 可选音效与陀螺仪边缘已在 L3 收尾落地，仍为零权限、零新控件；保留 `FeedbackUI.click()`、`Environment345.setTiltWanted()` 与 `pulse()` 的 `pulsing` 防循环处理。

## 提交

- L3 实现提交：`73708716a05d9132369f6ffd1be3b956f5293fa5`
- 若随后仅补记哈希，以 `git rev-parse HEAD` 为准。
- L3 收尾实现提交：`6c01662404a93828cd99c8591b34344beed02256`
- 若随后仅补记哈希，以 `git rev-parse HEAD` 为准。
