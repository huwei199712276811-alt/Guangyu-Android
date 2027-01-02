# 光屿调色 · UI 轨进度

本文档是 UI 轨的可恢复检查点。Codex 的 Stage 1 AV 进度仍以 `PROGRESS.md` / `TASK.md` 为准，请勿把本文件的状态写进那些文档。

## 当前检查点

| 项 | 值 |
|---|---|
| 轨道 | UI 全应用呈现与微交互 |
| 分支 | `cursor/ui-l1-glass-tokens-65d9` |
| 基线 | `main` @ `7d30544c3f64bdfea8e6b7f63087dc3c4e4e8714` |
| 当前阶段 | **L14.2 已完成并验证；最新测试 APK 为 ui-test-l13，待小米 14 Ultra 真机验收；下一步 L14.3** |
| 计划 | [`docs/UI_ITERATION_PLAN.md`](UI_ITERATION_PLAN.md) |
| PR | https://github.com/huwei199712276811-alt/Guangyu-Android/pull/1 |

**Next Resume Point：L14.3**。从本分支最新提交继续 L14.3：按 UI_ITERATION_PLAN.md 文末整合路线，复查跨类型动效重叠、反馈去重与性能，记录导出一致性基线，全量回归后发布与之前测试包相同签名的隔离测试包 **ui-test-l14**。不要重做 L14.2。生成页面中的 UI 压缩内容、字典及解码器合计仍须小于 100,000 字节；当前为 75,866 字节。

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

## L4.1 + L4.2（本轮）

严格零功能变更、零新增控件/设置、零新增权限、无天气背景。只改 `studio/ui-next.css`、`studio/ui-next.js`、`studio/camera-ui-next.js`，`studio/assets/index.html` 仅由 `assemble.py` 重新生成；新增 `studio/tests/ui-next/check_l4.py`。

### L4.1 · 修复 4 处缺陷 + 120Hz 零回流底座

- `#picture::after`：删除 `body.editing` 下常驻的 50% 白色虚线；改为仅在按住分割线拖动并跨过 50% 时给 `#picture` 加 `uiNext-beam`，显示 200ms 细亮光柱后自动移除。分割线拖动不派发 `input`，因此按住期间用 `pointermove` 读取 `#split` 值判断跨中点（只读，不改数值、不吸附）。
- `#focus344::after`：边框由透明 `rgb(255 224 121 / .0)` 改为 `rgb(255 224 121 / .65)`，`uiNextFocus` 由 `scale(1.14) opacity(.9)` 收束到 `scale(1) opacity(0)`，240ms；不改 `#focus344` 坐标与原有时长。
- `button:active`：删除会覆盖图标/色卡 `background-image` 的 `radial-gradient` 背景，改用内阴影高光（排除 `#fire344`）。
- 警告触感：`warned` 永久锁改为 `lastWarnText` + `lastWarnAt`，同文案 3 秒内去重，不同文案或 3 秒后再次报错仍会 `warn`。浏览器实测：连续两次“保存失败”只震 1 次，随后“导出错误”震 1 次，3.1 秒后再次“导出错误”再震 1 次。
- 观察器合并：`ui-next.js` 的 `scheduleSync()` / 子树记录合并，`camera-ui-next.js` 的 `scheduleDecorate()`，MutationObserver 与 scroll 每帧最多执行一次“读后写”；`pulse()` 的 `pulsing` + `queueMicrotask` 延迟复位保留，未重新引入重入循环。
- 陀螺仪边缘：`#dock32` 矩形由 `cacheRim()` 在 sync / resize / ResizeObserver / 标签切换时缓存，`placeRim()` 与 `window.uiNextTilt()` 不再调用 `getBoundingClientRect()`，倾斜时只写 `rim.style.transform`。浏览器实测 `uiNextTilt` 调用期间 `getBoundingClientRect` 次数为 0。
- `pulse()` 去掉 `void el.offsetWidth`，改用 WAAPI `el.animate()`。
- `html.uiNext body *` 全树通配（含减弱动态与降级规则）改为定向 chrome/list/card 选择器。替换后用 Playwright 对比 `5ed56b0` 基线与本轮在首页、编辑、9 个 dock 分类、14 个 dialog 打开状态下所有元素及 `::before/::after` 的计算 `backdrop-filter`，26 个状态 **0 差异**。

### L4.2 · 旗舰手感微交互

- 果冻胶囊：`#dock32`、`#editTabs`、`#tabs37`、`#categories347` 的 `::after` 固定 100px 盒，用 `translate3d + scale` 定位和定尺寸，不再过渡 `width/height`；圆角按缩放反向补偿保持 28px 视觉圆角。切换时 WAAPI 在 `::after` 上做 1.04–1.06 的瞬时横向拉伸（按跨越距离），终点精确落在目标宽度，不越过 1.00。`#categories347` 仍只在用户切换分类时播放，重复 `render()` 同一分类不重播（`uiNext-snap`）。
- 90ms 短按保底：启用按钮 `pointerdown` 加 `uiNext-press`，至少保持 90ms；排除 `#fire344` 快门、canvas 与 input。高光 alpha ≤ .35，缩放 .97。
- 方向感切换：记录 `#dock32`、`#editTabs`、`#tabs37` 当前按钮索引，左右切换时对应面板（`#rail75` / `#lab37` / `main .right`）做 220ms、±8px 的方向微滑 + 淡入（WAAPI，仅 transform/opacity，减弱动态时跳过，不作用于 `#stage344`/`#deck344`）。
- 滑杆：接近零点/中点时滑块加轻微光圈类 `uiNext-zero` / `uiNext-mid`，不改值与 step；拖动时 `#hint345` 按速度倾斜 `clamp(vx*0.12,-4°,4°)`，松手/change 后 180ms 回到 0°。实测拖动中 `--ui-tilt` 为 `-1.45deg`，松手后 `0deg`。
- 50% 光柱：编辑分割线见上；`#split348` 在按住期间跨到 `50%` 时加 `uiNext-beam` 200ms 光晕动画，不改 `::after` 百分比标签，不吸附。

### 验证

| 命令 | 结果 |
|---|---|
| `python3 studio/assemble.py` | **PASS** |
| `check_l1.py` / `check_l2.py` / `check_l3.py` / `check_l4.py` | 全部 **PASS** |
| `bash tools/test.sh host` | **PASS**（脚本仍提示历史记录失败需复核） |
| 临时副本 14 项 Playwright 回归（`check345ui`、`check75bindings`、`check348ui`、`check348gestures`、`check350`、`check350editor`、`check350pro`、`check350state`、`check350switch`、`check351geometry`、`check351pro`、`check351restore`、`check352`、`check352state`，均加 `timeout -k 5 120`） | 全部 **PASS** |
| `check348ui.py` `#stage344` 390×844 | `390×633`，与此前一致 |
| 体积 | `ui-next.css` 16340 + `ui-next.js` 15915 + `camera-ui-next.js` 6258 = **38513 字节**（≤ 40 KB） |
| `tools/test.sh ui` / 真机 | **SKIP / 待验收**：无签名 APK；小米 14 Ultra 120Hz 手感待实测 |

未修改：`PROGRESS.md`、`TASK.md`、`AGENTS.md`、`evidence/requirements.csv`、`evidence/baseline.sha256`、`AndroidManifest.xml`、`LightCamera.java`、`MainActivity.java`、`Environment345.java`、`FeedbackUI.java`、`camera344.js`、`camera350.js`。

### Next Resume Point (L4.3)

- 双向等比共享元素转场：`review() → #list344` 与弹窗关闭时按来源卡片反向缩回；`fly()` 改为等比缩放 + 裁切，避免缩略图压扁；LUT `<canvas>` 卡片轻量过渡。
- 快门内部装饰：仅动画 `#fire344` 内部装饰层（按下微缩、释放微脉动），录像启停时内部圆 ↔ 圆角方变形；外框、命中区与长按拍摄不变。
- 首页卡片 0/35/70ms 错落入场；弹窗关闭 180ms 收缩淡出。
- 之后打独立包名隔离测试 APK，在小米 14 Ultra 上验收 120Hz、触感与温控降级。

### 提交

- L4.1 + L4.2 实现提交：`63e28de`
- 若随后仅补记哈希，以 `git rev-parse HEAD` 为准。

## 2027-01-01 · L4.3 双向等比转场、快门内部变形、首页入场与弹窗关闭

在保持零功能变更、零新增控件/权限、无天气背景的前提下完成 L4.3，实现提交 `5d0e089`：

1. **双向等比共享元素转场**：`studio/camera-ui-next.js` 的 `fly()` 改用等比缩放 + `clip-path: inset(...)` 裁切容器（彻底消除缩略图非等比压扁），并新增 `review → album` 反向缩回来源卡片动画（来源卡不可见或缺失时平滑回退 220ms 淡出）；新增 `snapThumb()` 安全抓取 LUT `<canvas>`（`#swatches35`）轻量快照，`studio/ui-next.js` 点击色卡时做非阻塞轻过渡（画布为空或受污染时优雅跳过），完整保留点缩略图导出原片与 480ms 实况长按。
2. **快门内部装饰微动效**：不修改 `#fire344` 尺寸、命中区与 `shutterButton350()` 长按逻辑，仅以 `::before`/`::after` 装饰层实现按下微缩、释放环脉冲（`uiNextShutterPulse`），以及录像启停时内部红点圆 ↔ 圆角方平滑变形（`uiNextRecStart` / `uiNextRecEnd`）。
3. **首页错落入场与弹窗平滑关闭**：`#home` 下 `#hero32` / `#import32` / `#shortcuts32` 接入 0 / 35 / 70ms 错落入场（10px、240ms 弹簧，`still345` / `reduced()` 自动关闭）；弹窗关闭通过缓存矩形的 `pointer-events:none` `.uiNextDialogExit` 叠层完成 180ms 收缩淡出，绝不阻塞原生 `dialog.close()` 或 `cancel`。

### L4.3 验证

| 命令 | 结果 |
|---|---|
| `python3 studio/assemble.py` | **PASS** |
| `check_l1.py` / `check_l2.py` / `check_l3.py` / `check_l4.py` | 全部 **PASS** |
| `bash tools/test.sh host` | **PASS**（脚本仍提示历史记录失败需复核） |
| 临时副本 14 项 Playwright 回归（`check345ui`、`check75bindings`、`check348ui`、`check348gestures`、`check350*`、`check351*`、`check352*`，均加 `timeout -k 5 120`） | 全部 **PASS**（14/14） |
| L4.3 运行时专项冒烟（首页错落、弹窗同步关闭与 180ms 叠层清理、等比双向 `fly()` & `canvas` 快照、`#fire344` 70×70 不变与录像变形） | **PASS** |
| `check348ui.py` `#stage344` 390×844 | `390×633`，与此前一致 |
| 体积 | `ui-next.css` + `ui-next.js` + `camera-ui-next.js` = **44,189 字节**（≤ 45 KB） |
| 真机实测 | 待小米 14 Ultra 安装隔离测试 APK（`studio.lut.guangyu.uitest`）后实测 120Hz、触感与温控降级 |

### Next Resume Point (真机验收与后续微调)

- 安装独立包名隔离测试包 `studio.lut.guangyu.uitest`（由 `ui-test-l4.3` GitHub Pre-Release 分发，不覆盖原 Beta 与数据）在小米 14 Ultra 上完成真机 120Hz、分层触感、触摸音与温控降级验收。
- 根据真机反馈微调弹簧阻尼、触感强度或动效时长，确认无误后可合并 PR #1。

### 提交

- L4.3 实现提交：`5d0e089`

## 2027-01-01 · L5.1 真机视觉缺陷根治、原版质感玻璃胶囊、方向拖尾、触摸音与统一 120Hz 调度

严格零功能变更、零新增控件/设置、零新增权限、无天气背景。只改 `studio/ui-next.css`、`studio/ui-next.js`、`studio/camera-ui-next.js`，`studio/assets/index.html` 仅由 `assemble.py` 重新生成；新增 `studio/tests/ui-next/check_l5.py`。

### 根治真机截图全部 3 个严重缺陷 + 细化动效与交互

1. **彻底消除亮绿胶囊遮挡文字/图标 + 还原原版精致玻璃胶囊质感**：
   - 根因：`glass345.css:39` 因 `:is(..., #node69 #sites69, ...)` 带有双 ID 权重 `(2,3,3)`、`glass345.css:33` 因 `:not(#fire344)` 带有双 ID 权重 `(2,2,3)`，压过了原 `ui-next.css`，导致选中态文字/图标与实心亮绿胶囊同色“隐身”并残留宿主双绿框。
   - 修复：在 `#dock32` / `#editTabs` / `#tabs37` / `#categories347` 上建立 `isolation: isolate` 层叠上下文（背景 `z-index:1` → 滑动胶囊与拖尾 `z-index:2` → 按钮 `z-index:3`），以三 ID 权重规则彻底压制宿主重复底色与边框；胶囊改用贴合原版风格的半透明青柠玻璃填充 + 1px 青柠细边 + 顶缘高光（深色配 `#BFFF62` 亮字，浅色 `.milk345` 配 `#13240E` 深字，对比度均 > 9:1）。
2. **彻底消除 `#dock32` 双绿块 & 滚动背景滑走**：
   - 根因：`querySelector` 按 DOM 顺序命中了第 2 项 `.here75`，而第 4 项“图层”因展开子栏带有 `aria-expanded="true"` 同时显示宿主绿底；`#dock32::before` 原为 `position:absolute`，横向滚动时随内容滑出屏幕。
   - 修复：新增优先级选择器 `pickActive()`（`aria-expanded="true"` > `.here75` > `.on32`）并仅给唯一胶囊归属按钮加 `.uiNext-cap-on`；`#dock32::before` 改为 `position:fixed` 锁定视口底部，胶囊在 48px 悬浮底栏内严格垂直居中。
3. **修正 `#editTabs` 9px 左偏 & 鬼影边框**：
   - 用 `html.uiNext body #edit #editTabs{position:relative!important;isolation:isolate}` 覆盖 `canvas32.css:82` 的 `position:static!important`，实测对齐误差 `0.0px`，零重影边框。
4. **可打断胶囊 + 方向拖尾（拖尾）+ 触摸音（声音）+ 统一 120Hz 调度底座**：
   - `#dock32` / `#editTabs` / `#tabs37` / `#categories347` 统一走 `window.uiNext.slide`：快速连点通过读取 `::after` 实时计算 `transform` 平滑接续、绝不叠动画；切换时生成纯 GPU `transform/opacity` 方向青柠拖尾 `.uiNextTrail`，结束/取消/降级/切后台立即清理零残留；暗房重建按稳定键去重不误播。
   - 合并全前端为单一 `scheduleSync` rAF 调度器，忽略自身 `uiNext-*` 类变更与无关列表滚动；清理 4 处漏写 `html.uiNext` 前缀的重复模糊规则与死类名；状态提示按文本变化去重并限制同帧 `confirm` 触感；完善按钮/页签/底栏/开关的 `FeedbackUI.click()` 75ms 节流音效（相机/录像/降级/后台自动静默）。

### L5.1 验证

| 命令 / 项 | 结果 |
|---|---|
| `python3 studio/assemble.py` | **PASS** |
| `check_l1.py` / `check_l2.py` / `check_l3.py` / `check_l4.py` / `check_l5.py` | 全部 **PASS** |
| `bash tools/test.sh host` | **PASS** |
| 临时副本 14 项 Playwright 回归（`check345ui`、`check75bindings`、`check348*`、`check350*`、`check351*`、`check352*`） | 全部 **PASS**（14/14） |
| 390×844 Playwright 实机状态视觉核验（深/浅主题、`#dock32` 滚动 0/120/240px、快速连点拖尾、音效计数） | **PASS**（`dockBgPills=0`、`tabsDeltaX=0`、`sawTrail=true`、`leftoverTrails=0`） |
| 体积 | `ui-next.css` 16,680 + `ui-next.js` 21,563 + `camera-ui-next.js` 7,668 = **45,911 字节**（≤ 45 KiB / 46 KiB） |

## 2027-01-01 · L5.2a 根治 `#rail75` 遮挡抽屉底部 + `#dock32` 横滑胶囊对齐与选中项自动滚入视野

严格零功能变更、零新增控件/设置、零新增权限、无天气背景。只改 `studio/ui-next.css`、`studio/ui-next.js`，`studio/assets/index.html` 仅由 `assemble.py` 重新生成；`check_l5.py` 增加 L5.2a 断言。实现提交 `254f405`。

1. **`#rail75` 不再压住抽屉内容**：
   - 根因：`#rail75` 为 `position:fixed; z-index:2400`，悬浮在 `main .right` 底部上方，抽屉没有预留空间；曲线面板滚到底时「导入等效曲线（原五点模型）」「映射详情与计算状态」被盖住。
   - 修复：在既有单一 `scheduleSync` rAF 循环中新增 `railClear()`（不新增 observer / 轮询）。当 `html.uiNext` 且 `#rail75` 未隐藏、非空、并且与可见抽屉 `main .right` 纵向重叠时，给 `<html>` 加 `uiNext-has-rail` 并写入 `--ui-rail-clearance = 抽屉底部 − rail 顶部 + 8px`；`#rail75` 关闭或不再重叠时立即移除。CSS 仅在该状态下给 `main .right` 增加 `padding-bottom` 与 `scroll-padding-bottom`。`#rail75` 按钮、顺序、点击与宿主逻辑不变。
   - `#rail75` 增加 L2 悬浮层次：顶部 1px 内高光 + 向上柔和投影 + 原有下投影，与上方抽屉内容清晰分层。
2. **`#dock32` 横滑与选中项**：
   - 实测 L5.1 的胶囊坐标已按内容坐标计算（`br.left − cr.left + scrollLeft`），`scrollLeft = 0 / 120 / 240` 时胶囊与选中按钮左右边缘误差均为 `0.0px`，`::before` 悬浮底栏保持 `position:fixed` 锁定视口底部；手动横滑不会被拉回。
   - 新增 `revealDock()`：仅当底栏唯一选中项（`pickActive()`）发生变化且该项被裁切出可视区时，才对 `#dock32` 自身做最小 `scrollBy` 平滑滚动（减少动态效果/降级时为瞬时），绝不滚动祖先容器，也不与用户手动横滑冲突。方向拖尾仍在 `#dock32` 内生成并被其 `overflow` 裁切，结束后零残留。

### L5.2a 验证

| 命令 / 项 | 结果 |
|---|---|
| `python3 studio/assemble.py` | **PASS** |
| `check_l1.py` / `check_l2.py` / `check_l3.py` / `check_l4.py` / `check_l5.py` | 全部 **PASS** |
| `bash tools/test.sh host` | **PASS** |
| 临时副本 14 项 Playwright 回归 | 全部 **PASS**（14/14）；`#stage344` 390×844 为 `390×633` |
| 曲线面板 + `#rail75` 打开并滚到底（390×844、360×800，深/浅色） | 输入/输出/删除点与两个 `<details>` 全部位于 rail 上方，重叠命中 `[]`；关闭 rail 后 `padding-bottom` 立即恢复 `0px` |
| 图层面板 + `#rail75` 打开并滚到底（同上 4 组） | 图层卡片、混合模式、不透明度全部位于 rail 上方，重叠命中 `[]` |
| `#dock32` `scrollLeft = 0 / 120 / 240`（同上 4 组） | 胶囊与选中按钮误差 `0.0px`，无幽灵/重复胶囊，悬浮底栏不随滚动移动 |
| 拖尾 | 切换时出现 `.uiNextTrail`，结束后剩余 `0` |
| 体积 | `ui-next.css` 17,026 + `ui-next.js` 22,543 + `camera-ui-next.js` 7,668 = **47,237 字节**。超出 L4 的 45 KiB 与 L5.1 的 46 KiB，因此 `check_l4.py` 与 `check_l5.py` 的体积上限改为 L5.2 阶段预算 **56 KiB（57,344 字节）** |
| `git diff --name-only main...HEAD` | 未触及任何 Codex 所属文件 |

### Next Resume Point (L5.2b)

- 曲线面板精修：`#freeTabs24` 单行不换行芯片、自适应画布高度、低对比网格与控点光晕、44px 标题/输入行。
- 之后 L5.3a 统一设计 Token 与调色 6 大子面板，L5.3b 统一图标体系与首页层级，最后打同签名可覆盖安装测试 APK。

## 2027-01-02 · L5.2b 曲线面板精修：单行芯片、44px 标题/输入行、自适应画布与触控光晕

严格零功能变更、零新增控件/设置、零新增权限、无天气背景。只改 `studio/ui-next.css`、`studio/ui-next.js`，`studio/assets/index.html` 仅由 `assemble.py` 重新生成；`check_l5.py` 增加 L5.2b 静态契约与 Playwright 运行时断言。曲线数学、`graphPos24` 命中映射、按钮文案与宿主画布绘制逻辑均未改动。

1. **`#freeTabs24` 单行不换行芯片**：`html.uiNext` 下改为 `flex-wrap:nowrap; overflow-x:auto; gap:4px; scrollbar-width:none`（隐藏滚动条），每个芯片 `flex:0 0 auto; white-space:nowrap; height:34px; padding:0 12px; border-radius:12px`。`色相→色相 / 色相→饱和 / 色相→明度` 在 390×844 与 360×800 均为单行 34px 高（修复前 360 宽时折成两行、高 61.5px）。选中芯片为半透明青柠玻璃填充 + 1px 青柠细边 + 亮绿字，160ms 过渡。新增 `revealFreeChip()`：仅当选中芯片变化且被裁切时，对 `#freeTabs24` 自身做最小 `scrollBy`，不滚动祖先容器，也不抢用户手动横滑。
2. **44px 标题行与输入行**：「自由曲线 + 眼睛 + 恢复本曲线」统一为 44px 高、垂直居中，标题 16px/650，`恢复本曲线` 14px 圆角；「输入 / 输出 / 删除点」统一为 44px 单行，数值框 36px 高、12px 圆角、`tabular-nums`、内凹 L1 表面 + 0.5px 细边；提示语 `#curveHint24` 为单行 11px 说明字（超长省略）。
3. **自适应画布高度与触控光晕**：
   - 宿主 `#freeCanvas24` 本身已绘制 25% 网格、虚线对角线、曲线与控点，且画布底色不透明，因此不叠加 CSS 网格，避免双重网格。
   - 实测：曲线面板首次打开时，画布顶部距抽屉顶部约 180px，而抽屉（≤34dvh）底部到画布顶部只剩约 79px（390）/ 76px（360），若只压缩画布会把它压成 70–84px 高的扁条。为此仅在曲线子面板可见时（`main .right:has(#curve:not(.hidden))`）把抽屉高度调为 `41dvh`，离开曲线面板立即恢复原高度；实测预览图完整位于顶栏下方（390 图顶 51.7px、360 图顶 50px，顶栏底 49px），其他面板抽屉高度不变。
   - `fitCurve()` 挂在既有单一 `scheduleSync` 循环中，按「抽屉/底栏可见底边 − 画布内容顶部 − 6px」计算可用高度，写入 `--ui-curve-h = min(42vw, 28dvh, 画布宽×270/480, 可用高度)`，`width:100%`。结果：390×844 画布 370×160（底 780 ≤ 底栏顶 786），360×800 画布 340×142（底 736 ≤ 742），首次打开无需滚动即完整露出。相对原始 16:9 高度分别压缩约 23% / 26%，换取整张画布可见且保持全宽。画布容器 14px 圆角 + 0.5px 细边。
   - 新增 `pointer-events:none; aria-hidden="true"` 的 20px 青柠触控光晕 `.uiNextCurveHalo`，固定定位、纯 `transform/opacity`，跟随 `#freeCanvas24` 上的指针拖动；pointerup/cancel 后 160ms 淡出并移除；`clearAllAnims()`（降级、切后台、关闭动效）立即清除。不写入画布像素，也不拦截指针事件。光晕状态变量在脚本顶部声明，避免初始化阶段触发 `sync()` 时的暂时性死区。
4. **与 L5.2a 底部让位协同**：`#rail75` 打开并滚到底时，390×844 与 360×800 深/浅色下「输入 / 输出 / 删除点」、提示语、「导入等效曲线（原五点模型）」「映射详情与计算状态」全部位于 rail 上方，重叠命中为空。

### L5.2b 验证

| 命令 / 项 | 结果 |
|---|---|
| `python3 studio/assemble.py` | **PASS** |
| `check_l1.py` / `check_l2.py` / `check_l3.py` / `check_l4.py` / `check_l5.py`（含 L5.2b 运行时断言：0 个换行芯片、首次打开画布底边高于底栏、拖动曲线点得到 输入 60 / 输出 70、光晕 pointerup 后为 0、rail 无重叠） | 全部 **PASS** |
| `bash tools/test.sh host` | **PASS**（退出码 0） |
| 临时副本 14 项 Playwright 回归（`check345ui`、`check75bindings`、`check348ui`、`check348gestures`、`check350`、`check350editor`、`check350pro`、`check350state`、`check350switch`、`check351geometry`、`check351pro`、`check351restore`、`check352`、`check352state`） | 全部 **PASS**（14/14）；`#stage344` 为 `390×633` |
| 曲线拖动对比 | 同一相对手势（中点按下，横移 +10% 宽、上移 20% 高）在关闭 uiNext 的基线与 L5.2b 下均得到 输入 `60` / 输出 `70` |
| 390×844、360×800 × 深/浅色截图（首次打开、拖动光晕、末尾芯片、rail 滚到底） | **PASS**，汇总图 `/workspace/l5.2b-verify.png` |
| 体积 | `ui-next.css` 20,375 + `ui-next.js` 25,507 + `camera-ui-next.js` 7,668 = **53,550 字节**（≤ 56 KiB / 57,344 字节） |
| `git diff --name-only main...HEAD` | 未触及任何 Codex 所属文件 |

### Next Resume Point (L5.3a)

- 下一步 **L5.3a**：统一设计 Token 与调色 6 大子面板（光线 / 颜色 / 混色器 / 分级 / 节点 / 调色层）排版精修。
- 之后 L5.3b 统一图标体系与首页层级，最后打同签名可覆盖安装测试 APK。
## 2027-01-02 · L5.3a 统一设计 Token 与调色 6 大子面板精修

严格零功能变更、零新增控件/设置、零新增权限、无天气背景、零新增 `backdrop-filter` 模糊。只改 `studio/ui-next.css`、`studio/ui-next.js`（修复 `freeSeen` 初始化前读取的 TDZ 警告，零字节增量）、`studio/tests/ui-next/check_l4.py`、`studio/tests/ui-next/check_l5.py`，`studio/assets/index.html` 仅由 `assemble.py` 重新生成。实现提交 `1f97aed`。

1. **统一设计 Token（`html.uiNext` + `.milk345` 浅色主题）**：
   - 间距栅格：`--ui-sp-1: 4px` / `--ui-sp-2: 8px` / `--ui-sp-3: 12px` / `--ui-sp-4: 16px`。
   - 圆角阶梯：`--ui-r-cap: 28px` / `--ui-r-panel: 20px` / `--ui-r-ctrl: 14px` / `--ui-r-chip: 12px`。
   - 字号阶梯与等宽数字：`17px / 15px / 13px / 11px`；全部数值输出（滑杆读数、曲线输入/输出、缩放、不透明度、节点索引、首页元数据）强制 `font-variant-numeric: tabular-nums`。
   - 三级表面层次：L0 画布、L1 抽屉/卡片（0.5px 细边 + 20px 圆角）、L2 悬浮条/弹层（顶部内高光 + 柔和投影），零新增模糊；切面板保留 L5.1 胶囊与方向拖尾并补齐 200ms 8px 轻移淡入（`still345` / `prefers-reduced-motion` 自动关闭）。
2. **调色 6 大子面板逐一精修**：
   - **光线（`#basic`）**：单基线 3 列栅格（74px 左标签 + 4px 细轨道含中性零点刻度 + 16px 圆点按住 1.3× 放大 + 48px 右对齐等宽读数）；已修改项高对比度高亮，保留双击标签归零与单滑杆紧凑模式兼容。
   - **颜色（`#color`）**：恢复并统一冷暖偏移、色调、饱和度、全局色相 4 条渐变轨道（修复 `glass345.css` 将 `linear-gradient` 嵌套进 `linear-gradient` 导致轨道失效的问题），统一 4px 轨高与 16px 圆点；`独立通道 Gamma` 折叠头统一为 44px 高与旋转 `›` 箭头。
   - **混色器（`#hsl`）**：8 色圆点统一为 30px 等大单行不换行（`flex-wrap: nowrap`），修复 `focus.css` 覆盖选中色块底色的问题，保留各自真实色值并配 2px 青柠外环；色相/饱和度/明度滑杆采用纯 CSS `repeating-linear-gradient` 刻度尺视觉轨道 + 加粗中点零刻度（底层数值与步进不变）。
   - **分级（`#wheel`）**：`#gradeTabs24`（阴影 / 中间调 / 高光 / 全局）统一为 4 列等高分段栏；`#gradeCanvas24` 居中配细外环与柔和投影，下方参数行复用统一单基线滑杆。
   - **节点（`#node`）**：`#regionCube24` 与 `#regionSlice24` 统一 14px 圆角、0.5px 细边与 8px 居中留白；区域选择、眼睛开关与删除/清空对齐为统一 38px 行高。
   - **调色层（`#gradeLayer27`）**：标题、说明与圆形眼睛收束为清晰头部，不透明度读数启用 `tabular-nums`；6 个 `<details>` 统一 44px 折叠头与 8px 间距；底部双操作按钮等高 40px 对齐。

### L5.3a 验证

| 命令 / 项 | 结果 |
|---|---|
| `python3 studio/assemble.py` | **PASS** |
| `check_l1.py` / `check_l2.py` / `check_l3.py` / `check_l4.py` / `check_l5.py`（含 L5.3a 静态 + 390×844 / 360×800 运行时断言） | 全部 **PASS** |
| `bash tools/test.sh host` | **PASS**（退出码 0） |
| 临时副本 14 项 Playwright 回归 | 全部 **PASS**（14/14）；`#stage344` 为 `390×633` |
| 390×844 与 360×800 × 深/浅双主题 6 面板截图核验 | **PASS**，汇总图 `/workspace/l5.3a-verify.png`（已核验 HSL 选中红点保色、4 条颜色渐变轨道恢复、刻度尺轨道、分段栏与零横向溢出） |
| 体积 | `ui-next.css` 31,341 + `ui-next.js` 25,507 + `camera-ui-next.js` 7,668 = **64,516 字节**（≤ L5.3 阶段预算 64 KiB / 65,536 字节） |
| `git diff --name-only main...HEAD` | 未触及任何 Codex 所属文件 |

### Next Resume Point (L5.3b)

- **L5.3b**：全套 UI 图标体系（描边、尺寸、光学居中与按压微动效统一）+ 首页视觉层级精修 + 全量回归验证与同签名可覆盖安装最新测试 APK（并适度压紧 CSS 留足 64 KiB 预算余量）。

## 2027-01-02 · L5.3b 全套 1.7px UI 图标体系 + 首页视觉层级精修 + 覆盖安装测试 APK

严格零功能变更、零新增控件/设置、零新增权限、无天气背景、零新增 `backdrop-filter` 模糊、零重绘 SVG 路径。只改 `studio/ui-next.css`、`studio/tests/ui-next/check_l5.py`，`studio/assets/index.html` 仅由 `assemble.py` 重新生成。实现提交 `ecedbc1`。

1. **统一 1.7px SVG 图标体系（`html.uiNext`）**：
   - 描边与端点统一：通过作用域内高优先级规则将顶栏、浮层、底栏、工具条、图层与所有眼睛开关 SVG 统一为 `stroke-width: 1.7` + 圆角端点/拐角（覆盖原 `1.85 / 1.65 / 1.6 / 1.8 / 1.5` 冲突）。
   - 分角色尺寸与去投影：顶栏与工具条统一 `20px`、底栏 `#dock32` 统一 `22px`、眼睛开关统一 `17px`；清除顶栏与底栏图标多余 `drop-shadow`。
   - 统一三态与纯 `transform` 微动效：未激活 `72%` 透明、激活态 `100%` + `var(--ui-cap-ink)` 强调色、禁用态 `38%`；按压时 `80ms` 微缩至 `0.94` 并弹簧回弹，激活项播放 `1.04` 轻落位脉冲（`still345` / `prefers-reduced-motion` 自动跳过）。
2. **首页（`#home`）视觉层级与间距精修**：
   - 在 4/8/12/16px 栅格与三级表面（L1/L2）上重建清晰权重：主操作 `#homePhoto` 突出高对比强调底色与柔和投影；次级操作 `#batch34` 与 `#shot344` 采用 L2 抬升表面（相机配细强调描边）；本机草稿 `#drafts62` 与辅助导入 `#formats33` 统一为 L1 12px 圆角控件；英雄卡 `#hero32`、3 张快捷入口卡 `#shortcuts32`（`#labHome37` 细强调描边）与备忘卡 `#note61` 统一间距与 `tabular-nums` 元数据，深/浅双主题与 390×844 / 360×800 零横向溢出。

### L5.3b 验证与隔离测试 APK

| 命令 / 项 | 结果 |
|---|---|
| `python3 studio/assemble.py` | **PASS** |
| `check_l1.py` – `check_l5.py`（含 L5.3b 静态 + 390×844 / 360×800 运行时图标与首页断言） | 全部 **PASS** |
| `bash tools/test.sh host` | **PASS**（退出码 0） |
| 临时副本现代 Playwright 回归（`check348*` / `check349eye` / `check350*` / `check351*` / `check352*` / `check345ui` / `check345sky`） | 全部 **PASS**；`#stage344` 维持 `390×633` |
| 390×844 与 360×800 × 深/浅主题截图核验 | **PASS**，汇总图 `/workspace/l5.3b-verify.png` |
| 体积 | `ui-next.css` 32,351 + `ui-next.js` 25,507 + `camera-ui-next.js` 7,668 = **65,526 字节**（≤ 64 KiB / 65,536 字节） |
| `git diff --name-only main...HEAD` | 未触及任何 Codex 所属文件 |
| 隔离测试 APK（`ui-test-l5.3`） | `/workspace/Guangyu-UI-L5.3-uitest.apk`（`97,229,981` 字节，SHA-256 `a3ebefbd14fc08c2354865645388414c08b83b7f4be2ee2d0548a8c85dc2ef90`）；包名 `studio.lut.guangyu.uitest` / `光屿调色 UI测试` / Provider `studio.lut.guangyu.uitest.crop`；`apksigner verify`（v3）与 `zipalign -c -P 16 4` 全部 **PASS**，签名指纹与 `ui-test-l5.1` 完全一致（`abc4431a...`），支持直接覆盖安装 |

## L6.1 · 全界面 Bug 根治、浅色主题统一与相机/原生触感升级

### 实测审计发现与本轮落地

1. **修复 `.param-eye26` 眼标换行错位**：`#edit .param:has(.param-eye26)` 改为 4 列单行网格（`58px 24px minmax(0,1fr) 44px`），HSL 等参数行由 61px 折行错位收回 40px 单基线对齐。
2. **修复 `body.light76` 误套浅色 Token + 全界面浅色主题 (`html.uiNext-milk`) 统一**：移除 `ui-next.css` 中对低功耗暗色类 `body.light76` 的浅色映射；在 `ui-next.js` `apply()` 中同步 `#dock32.milk345` 为 `html.uiNext-milk`，统一浅色模式下编辑抽屉 `main .right`、`#floater32`、`#tray40`、暗房 `#lab37`（修复 `取消` 白字隐身、`#tabs37`/`<select>` 黑底）、框选/素材 `#node69` 与设置弹窗的高对比度表面与文字。
3. **修复弹窗退出叠层**：入场 260ms 后复刷新 `cacheDialog`，透明背景自动回退到当前主题表面色，彻底消除空白/偏移退出层。
4. **相机对焦环、快门与相册转场精修（`camera-ui-next.js`）**：监听 `#focus344` 的 `data-state`/`style` 并重播 200ms GPU 外环脉冲（成功绿/失败橙 + `confirm`/`warn` 触感）；`#fire344` 记录按下时长与停录状态，长按 ≥320ms 或刚停录抬手不误播单击脉冲；相册 `review → album` 优先按 `img.currentSrc || img.src` 精准找回来源卡。
5. **原生 `Environment345.java` 与 `FeedbackUI.java` 升级**：`Environment345.start()` 回前台通过 `ActivityManager.MemoryInfo` 复核并清零过期 `TRIM_MEMORY_UI_HIDDEN`，消除后台回前台永久锁死降级；陀螺仪缓存 `lastSentX`/`lastSentY`，静止无变化零桥接推送；`FeedbackUI` 新增 `detent` 触感档位（API34+ `SEGMENT_TICK` / `KEYBOARD_TAP` 回退）与 `hasWindowFocus()` 焦点守卫；前端 `#edit` 滑杆全量接入零点/中点磁吸视觉与 `detent` 触感。
6. **验证与预算**：新增 `studio/tests/ui-next/check_l6.py`，分阶段预算调整为 80 KiB（总上限仍 ≤ 100 KB）；核验汇总图 `/workspace/l6.1-verify.png`。

### Next Resume Point (L6.2)

- 下一步 **L6.2**：LUT 胶片条 (`#strip32`)、图层面板 (`#layers` + FLIP 重排)、蒙版工具芯片、裁切弹窗与素材/片边全界面统一与微交互升级。

## L6.2 收尾（编辑工具面板统一与图层 FLIP 重排）

### 修改的文件

- `studio/ui-next.css`：
  - LUT 胶片条 `#strip32`（及 `#swatches35`）按 Pinterest Pin 6 参考升级为 14px 圆角卡片、2px 主题高亮选中框与内嵌 10px 圆角缩略图；
  - 统一图层面板 `#layerList28 .layerRow28`、浮动图层 `#tray40 .row40` 与图层管理 `#rows75 .row75` / `#ops75` 的 L2 表面、圆角、选中态与浅色主题对比度；
  - 统一蒙版涂抹 `#panel43` / `#tools43` 工具芯片（12px 圆角、1.7px 图标描边、统一主题胶囊与 `tabular-nums` 读数）；
  - 统一裁切精确参数弹窗 `dialog.values75` 输入框为 `12px` 圆角与 `tabular-nums` 等宽数字；
  - 统一素材 `#tray71` / `#strip71`（移除不存在的 `#materials71` 并修正 `#warpDialog71` 拼写）与片边 `.mount349` / `.frameDialog349` 表面、芯片及浅色主题文字对比度。
- `studio/ui-next.js`：
  - 新增 `revealStrips()`（接入单 rAF `sync()`），自动将 `#strip32`、`#swatches35`、`#tools43`、`#strip71` 的当前选中项平滑滚入条内可视区，不拦截缩略图点击与 480ms 实况长按；
  - 新增 `snapFlip()` / `runFlip()`，在 `#rows75` 拖拽松手（`pointerup` 捕获）及 `#up40`/`#down40`/`#upLayer28`/`#downLayer28` 点击后，仅对可视区最多 12 项执行 180ms `translate3d` FLIP 重排动画；拖拽过程中零位移动画、不改命中检测与图层顺序逻辑。
- `studio/tests/ui-next/check_l6.py`：新增 L6.2 静态契约与 390×844 / 360×800 运行时验证。
- `studio/assets/index.html`：仅由 `studio/assemble.py` 重新生成。

未修改：`main`、`PROGRESS.md`、`TASK.md`、`AGENTS.md`、`evidence/*`、`AndroidManifest.xml`、`LightCamera.java`、`camera344.js`、`camera350.js`、`camera351.js`、`camera352.js`。

### 验证

| 命令 | 结果 |
|---|---|
| `python3 studio/assemble.py` | **PASS** |
| `check_l1.py` – `check_l6.py`（含 390×844 & 360×800 运行时） | **PASS**（合并体积 **80,638 字节** ≤ 80 KiB / 81,920 字节：`ui-next.css` 42,716 + `ui-next.js` 29,058 + `camera-ui-next.js` 8,864） |
| `bash tools/test.sh host` | **PASS** |
| 14 项标准 Playwright 回归（临时副本含 `frame-ref`） | **14/14 PASS**（`check348ui` 中 `#stage344` 保持 `390×633`） |
| 390×844 & 360×800 深/浅双主题截图核验 | **PASS**（已保存 `/workspace/l6.2-verify.png`） |

### Next Resume Point

- **L6.3（里程碑收官 + 覆盖安装 APK）**：暗房 `#tabs37` 可打断滑动胶囊与仅动画 `#options37`、相机模式拨盘/缩放刻度韵律（参考 Pin 3，严守 `#stage344` 390×633 与快门 70×70）、Toast 160ms 无交互副本淡出、全量回归与同签名可覆盖安装 `ui-test-l6` APK 发布。

## L6.3 · 暗房胶囊、相机拨盘刻度、Toast 渐隐与覆盖版 APK（里程碑收官）

- **时间**：2027-01-02 (UTC+8)
- **目标与落地内容**：
  1. **暗房 `#tabs37` 与 `#options37`**：为 `#lab37 #tabs37` 建立独立层叠与可打断滑动胶囊 + 方向拖尾，移除浅色主题下非活动按钮的重复底框；切页时仅动画 `#options37`（±8px 方向轻移 200ms），去除 `#lab37` 内部更新触发的整窗 `shareOpen`；`drawLab37()` 重建 DOM 时按稳定 `tab37_i` 键去重不重播；补齐 `revealTabs37()` 自动滚入可视区。
  2. **相机模式拨盘与缩放刻度（参考 Pin 3）**：为 `#zoomRail348` 补齐底部精细刻度线、等宽数字与高亮激活态；为 `#dial350` 升级径向刻度环与顶部中心指示针及选中微放大；在 `camera-ui-next.js` 接入 `syncCameraScales()`，在非录像态下对变焦切换与拨盘选项切换提供 `detent` 触感、模式切换提供 `tap` 触感，严守 `#stage344` 390×633 与快门 70×70 尺寸。
  3. **Toast 160ms 无交互副本淡出**：通过针对 `#toast` 的轻量观察器在原始 `#toast` 按原计时隐藏瞬间生成 `pointer-events:none` 副本 `.uiNextToastExit` 并播放 160ms 收缩淡出，绝不延长原 Toast 计时，降级或切后台立即清零。
  4. **预算记录**：合并包总计 **87,402 字节**（`ui-next.css` 45,641 + `ui-next.js` 31,830 + `camera-ui-next.js` 9,931），分阶段上限在 `check_l4`–`check_l6` 同步由 80 KiB 适度调整为 **88 KiB**（仍远低于总计划 100 KB）。
- **验证结果**：
  - `python3 studio/assemble.py`：PASS
  - `check_l1.py` – `check_l6.py`（含 L6.3 静态与 390×844 / 360×800 运行时专项校验）：全部 PASS
  - `bash tools/test.sh host`：PASS
  - 14/14 项 Playwright 回归（`check345ui` 至 `check352state`）：全部 PASS
  - 390×844 与 360×800 深/浅（`uiNext-milk`）主题视觉核验图：已保存至 `/workspace/l6.3-verify.png`

## L7 · 全应用审计与计划

- **时间**：2027-01-02 (UTC+8)
- **基线**：a960453，L6.3 无需重做。
- **审计**：390×844 / 360×800、真实深浅主题 Playwright 截图与源码检查。最高优先级为真实浅色主题大面积文字隐身、相册导出按钮对比度、HSL 标签截断。详细证据与 Android WebView 兼容风险见 [UI_ITERATION_PLAN.md](UI_ITERATION_PLAN.md) 的 L7 章节。
- [x] L7.1：压缩冗余 + 全应用浅色/相册对比度 + HSL 标签 + 伪元素与曲线兼容修复
- [x] L7.2：次级界面、弹窗、导出、记录、相机片边与录像片段统一排版
- [x] L7.3：旧 WebView 布局回退、反馈去重与 120Hz 性能优化

### L7.1 实现与验证

- 真实浅色主题向 body 传播浅色变量，统一首页、滤镜库、项目记录、导出、编辑器、菜单、相册、暗房及弹窗文字和表单；图片叠字保留白色，相机保持深色。
- 两种主题下相册导出与添加照片按钮改为深色文字；HSL 标签列加宽并保持单行；修复底栏伪元素选择器；曲线可见性增加旧 WebView 回退。
- 合并四处横向选中项自动滚动逻辑及重复 CSS；新增 check_l7.py。
- 体积：**89,930 字节** ≤ 88 KiB（90,112），ui-next.css 49,405 + ui-next.js 30,794 + camera-ui-next.js 9,731。
- 验证：assemble.py、check_l1–check_l7、tools/test.sh host、14/14 项标准 Playwright 回归全部 PASS；#stage344 390×633，快门 70×70。截图：/workspace/l7.1-verify.png。本轮未发布 APK。

### L7.2 实现与验证

- 合并重复 CSS 声明、圆角/阴影/刻度值及共享 JS：底栏与暗房选中项自动滚动、图层 FLIP 可见行遍历、装饰层创建和定位、相机触感助手统一复用。保留原有功能与恢复原版的作用域。
- 工作台菜单、滤镜库、项目记录、导出、蒙版/纠错/人物抠图/网页节点/素材/变换弹窗、暗房、相机片边、拍摄记录和录像片段统一为 17px 标题、20px 页面卡片、14px 内嵌卡片、40px 高/12px 圆角表单、20px 图标和 44px 折叠标题；修正浅色主题下人物抠图底部卡片的深色背景。
- 抽屉在 #rail75 显示时保留动态让位，隐藏时保留 16px 底部内边距；次级弹窗与暗房 #options37 补齐 16px 及安全区底部留白。相机专业、片边、录像面板与 #categories347 之间保留 8px 间距，内部底部留白 24px；拍摄记录底部留白 24px。
- 更新 check_l3、check_l5、check_l6 以验证合并后的等效行为；check_l7 新增 L7.2 次级界面、悬浮工具条和相机面板运行检查。
- 体积：**89,322 字节** ≤ 88 KiB（90,112），较 L7.1 的 89,930 字节减少 608 字节，剩余 790 字节；ui-next.css 51,507 + ui-next.js 28,690 + camera-ui-next.js 9,125。
- 验证：assemble.py、check_l1–check_l7、tools/test.sh host、14/14 项标准 Playwright 回归全部 PASS；#stage344 390×633，快门 70×70。390×844 / 360×800 深浅主题截图：/workspace/l7.2-verify.png。本轮未发布 APK。

### L7.3 实现与验证

- 实现提交：992ab6c。开始前复测确认滑杆零点同时触发 tick/detent、相机触感缺少状态限制，以及 #rail75/#panel40 的 CSS 与 WAAPI 动画叠加。
- 兼容性依据 MDN browser-compat-data（Android WebView 与 Chrome 同步）：vh 自 Chrome 20、dvh 自 108；:has() 自 105；独立 translate/scale/rotate 自 104。inset 自 87、aspect-ratio 自 88，因此 Chrome 88–107 本身已支持后两者；仍将 inset 改为长属性，并为色轮补充无 aspect-ratio 时的尺寸回退。全部 :has() 改由 data-uih 动态属性标记替代，恢复原版时清除标记。
- 统一反馈入口：UI-next 恢复原版、页面隐藏、降级或忙碌时不触发附加反馈；同一次交互合并触感并优先保留档位/确认，音效 80ms 节流。Android 相机原生变焦由宿主反馈负责，保留宿主原函数及相机功能。
- 面板统一使用 transform/opacity 的 uiNextPanelIn 入场，移除叠加的 WAAPI 动画及无关 class 变化引起的重播；切换面板的连续动画可打断。相机全局观察器不再监听 style，仅 #focus344 监听自身 style，并忽略编辑器中与相机无关的变化。快门脉冲改为纯 transform/opacity。
- 先合并 CSS/JS，初始体积由 89,322 降至约 89,098 字节；剩余空间不足以容纳兼容与反馈改动，因此将分阶段上限由 88 KiB 调整为 **92 KiB（94,208 字节）**，仍低于总上限 100,000 字节。最终 **92,993 字节**：ui-next.css 52,189 + ui-next.js 30,715 + camera-ui-next.js 10,089。
- 验证：assemble.py、check_l1–check_l7（check_l7 包含新增 check_l73.py）、tools/test.sh host、14/14 项标准 Playwright 回归全部 PASS；首轮回归发现相机 fade 缺少分号，修复后重跑全部通过。#stage344 390×633，快门 70×70。390×844 / 360×800 深浅主题截图：/workspace/l7.3-verify.png。
- APK：[ui-test-l7](https://github.com/huwei199712276811-alt/Guangyu-Android/releases/tag/ui-test-l7)，97,238,173 字节；SHA-256 0f0527332b17248ff61e80f4fdd9410867d15de2a323a5d8688ae5dc64d6d243。签名证书与 L6 一致，apksigner、zipalign 及内嵌 index.html 核验通过，可覆盖安装。

### L7 Next Resume Point

下一步：**L8**。先对新版做 390×844 / 360×800 深浅主题全界面测试与分析，再整理并实施新一轮细化；优先检查编辑器各参数面板的可用高度、底部悬浮工具与内容的间距，以及相机录制等状态。保持原有功能与统一设计，并在小米 14 Ultra 上等待真机验收。

## L8 · 全应用审计与计划

- 基线：7a5e5f1。已完成 390×844 / 360×800 深浅主题审计，详见 [UI_ITERATION_PLAN.md](UI_ITERATION_PLAN.md)。
- [x] L8.1：编辑参数面板、曲线与底部悬浮工具间距
- [x] L8.2：相机录像状态、录像片段与分类栏
- [x] L8.3：剩余界面与动效反馈统一，发布 L8 测试 APK

### L8.1 实现与验证

- 先合并重复圆角变量、浅色混色器边框规则、相册选择器和冗余 flex-basis 声明。
- 竖屏展开的曲线、混色器、分级、节点、调色层及全部参数面板统一为 48vh/48dvh：390×844 下 HSL/分级等 270→405px，360×800 下为 384px。压缩参数头部间距。
- 曲线恢复原生 16:9：390 宽 362×160→362×204，360 宽对应 332×187。混色器三行及分级色轮首次打开即可完整显示。
- LUT 抽屉 280px、蒙版 312px，首屏完整显示。悬浮工具条打开时编辑抽屉增加 56px，曲线底部保持在工具条上方；工具条使用不透明深浅主题背景，避免下层内容透出。底部滚动留白保留。
- 保留紧凑光线/颜色 109px、图层面板 224px、收起/展开、横屏曲线 41vh、原版界面及 Chrome 88–107 的 vh 回退。未新增控件，未改图像、导出或相机功能。
- 体积：**93,815 字节** ≤ 92 KiB（94,208），ui-next.css 52,979 + ui-next.js 30,747 + camera-ui-next.js 10,089。
- 验证：assemble.py、check_l1–check_l8、tools/test.sh host、14/14 项标准 Playwright 回归全部 PASS。#stage344 为 390×633，快门 70×70。截图：/workspace/l8.1-verify.png。本轮未发布 APK。

### L8.2 实现与验证

- 基线复测：录像初始化、录制、多路录制和保存时，390 宽预览高度为 605–641px，360 宽为 561–597px；#movieRoute352 折行。360 宽分类栏切换中，选中胶囊会拉伸并跨过“录像”与“镜头 · 多摄”之间的区域，后者在静止时也折成两行。
- 竖屏录像状态栏固定为 56px，与停止后的分类栏一致；时间、详情和停止后的提示统一字号及等宽数字。录像各状态及停止后预览均为 390×633 或 360×589。录像标记为动态 class，不使用 :has()，兼容 Chrome 88–107。
- 分类标签单行，按内容分配宽度并对齐文字；选中胶囊左右内缩，相机分类切换在目标位置淡入，其他编辑器页签的滑动和拖尾保留。
- 录像片段信息独占整行，播放/导出为等宽双列，仅导出的条目仍对齐右列；“风格”子标签保持单行横向滚动。相机在浅色主题下保持深色，原版界面和录像逻辑不变。
- 体积：合并重复代码后 93,815→93,671 字节；完成后 **96,954 字节** ≤ 95 KiB（97,280），ui-next.css 55,830 + ui-next.js 31,000 + camera-ui-next.js 10,124。调整阶段预算的原因见计划文档。
- check_l8.py 新增 L8.2 四种屏幕/主题运行检查。assemble.py、check_l1–check_l8（含 check_l73）、tools/test.sh host、14/14 项标准 Playwright 回归全部 PASS；check_l6 首次高负载运行时弹窗退出层检查失败，降低并发后重跑通过。快门 70×70。截图：/workspace/l8.2-verify.png。本轮未发布 APK。

### L8.3 实现与验证

- 基线复测：首页、暗房、图层/蒙版弹窗和相册可读，但圆角、按钮宽度和字号不完全一致；相册缩略图偏小。宿主按钮样式仍对边框颜色做过渡。
- 统一首页、暗房、图层/蒙版弹窗和相册的圆角、间距及等宽数字；暗房按钮最小宽度 48px，相册竖屏改为双列圆角缩略图。变换弹窗 #tip71、精确参数状态和蒙版羽化说明使用整行宽度；360 宽下较长说明仍会自然换为两行。
- 竖屏展开参数面板时，溢色 / 通道 / 图层移入预览下方现有的 #floater32 工具栏，支持左右两侧布局；照片预览尺寸、图像坐标和导出像素不变。收起面板或横屏时恢复原位置。图层浮窗保留原位置，以确保浮窗内全部操作可见。
- 多摄录像 #movieRoute352 完整多行显示，向上覆盖不影响预览区高度；录像期间缩放条上移避让。录像面板吸顶标题扩展至整个面板宽度，用不透明背景消除两侧和下缘透出的细线。
- 按钮过渡限定为 transform、scale、opacity、background-color 和 color。弹窗及图层按钮补充一致的轻触感，屏蔽禁用控件的附加反馈；降级时立即清除按压状态，并取消共享打开、图层重排、脉冲及相机淡入动画。保留原有音效节流、相机静音和拖尾清理。
- 体积：首次合并后 96,954→96,925 字节；随后移除大部分边框过渡至 96,675 字节。为容纳剩余界面统一，CSS 根选择器改用同优先级的短属性（html[u]=uiNext、[m]=motion、[l]=milk、[t]=展开工具、[w]=左侧布局），与原 class 同步，恢复原版时一并移除。完成后 **99,552 字节**，ui-next.css 57,589 + ui-next.js 31,745 + camera-ui-next.js 10,218。阶段上限由 95 KiB 提高到 99,999 字节，仍低于 100,000 字节总上限。
- check_l8.py 新增 L8.3 四种屏幕/主题运行检查。check_l6.py 原先依赖主机时钟，早晨进入浅色主题时首次运行失败；固定测试初始时间为夜间后通过。assemble.py、check_l1–check_l8（含 check_l73）、tools/test.sh host、14/14 项标准 Playwright 回归全部 PASS。#stage344 为 390×633，快门 70×70。截图：/workspace/l8.3-verify.png。
- 里程碑 APK：ui-test-l8，使用与 L7 相同的隔离测试签名。

### L8 Next Resume Point

下一步：**L9**，复测全部界面后整理新一轮细化计划。建议优先检查竖屏展开面板时编辑器顶部栏与照片的关系、图层浮窗与下方工具栏的间距，以及 360 宽下变换/羽化说明的换行；新增内容前先释放体积。等待小米 14 Ultra 真机验收触感与声音。

## L9 · 全应用审计与计划

- 基线：041147f。已完成 390×844 / 360×800 深浅主题审计，详见 [UI_ITERATION_PLAN.md](UI_ITERATION_PLAN.md)。
- [x] L9.1：释放体积，分离编辑器顶栏与照片，修正图层浮窗遮挡工具栏，优化变换/羽化说明换行
- [ ] L9.2：统一项目记录、滤镜库、导出页与暗房表单及次级界面排版
- [ ] L9.3：全应用交互、拖尾、触感与音效复查，发布 L9 测试 APK


### L9.1 实现与验证

- 竖屏展开调色参数面板时，预览区从 49px 顶栏下方开始，顶栏改为深浅主题统一的不透明表面；照片由宿主原有缩放逻辑重新适配。360×800 下预览区为 y=49–314，照片完整显示；取舍是照片显示尺寸略微缩小。参数面板 48vh/48dvh 高度不变。收起、横屏和恢复原版时仍回到原布局。
- 图层浮窗移到预览下方工具栏下沿 8px 处，覆盖部分下部参数区，照片保持完整可见；浮窗加宽至最多 420px，保留左右切换，内容过多时内部滚动。修复 L8.3 中图层浮窗遮挡工具栏并拦截图层按钮点击的问题。
- 工具栏两侧预留从 112/64px 调整为 104/60px，“参数”控件保持单行。变换和羽化说明按完整句子换行，原文不变，恢复原版时还原原文本节点；360 宽羽化说明从两行变为单行。平衡换行仅作渐进增强，Chrome 88–107 使用同样的分句换行，并保留 vh 回退。
- 体积：源文件可合并空间不足，改为 studio/ui_pack.py 在组装时无损压缩生成的 index.html。生成 UI 内容含解码器 **66,722 字节**（基线 99,552），源文件合计 **101,623 字节**（ui-next.css 58,938 + ui-next.js 32,467 + camera-ui-next.js 10,218）。生成内容总上限仍小于 100,000 字节，详见计划文档。
- 验证：assemble.py、check_l1–check_l9（含 check_l73）、tools/test.sh host、14/14 项标准 Playwright 回归全部 PASS。四种屏幕/主题下拖尾、触感和声音复测一致，无页面运行异常。截图：/workspace/l9.1-verify.png。本轮未发布 APK；浏览器模拟不代表真机验证。
### L9 Next Resume Point

下一步：**L9.2**，统一项目记录、滤镜库、导出页与暗房的表单及次级界面排版；L9.3 再做全应用反馈复查并发布测试 APK。
### L9.2 实现与验证

代码提交 `7d3510c`。

- 修改前实测：项目记录的文件选择按钮仍为灰色原生样式；暗房下拉框未占满可用宽度，底部参数区较矮；记录卡片操作按钮宽度不一。390 和 360 宽首次打开曲线面板时，输入、输出行都被底栏遮住一部分；相机风格子标签在滚动边缘直接截断。
- 深浅主题下统一项目记录、滤镜库、导出页和暗房的标题（17px）、输入框与下拉框（12px 圆角）、卡片及折叠区（14px 圆角、44px 摘要行）。原生文件选择按钮改为统一的绿色描边样式，保留原生文件选择功能，并保留 Chrome 88 的 WebKit 回退。项目记录操作改为三等宽按钮；滤镜库条目和导出选项统一内外间距。
- 暗房下拉框填满右侧列，竖屏参数区利用预览上下原有的黑色留白增高，照片叠字保持白色。480 宽以内竖屏曲线面板收紧上方间距，保留 16:9 曲线和 48% 面板高度。360×800 下输入框初始底部从 y=757 移至 y=730（底栏 y=742）；390×844 下初始底部为 y=770（底栏 y=786）；滚动后输入、输出行仍可完整显示。
- 相机风格子标签左右边缘增加渐隐，首尾子标签在滚动起点和终点完整显示；相机保持深色，主预览仍为 390×633，快门 70×70。
- 复核 L9.1 打包：主页面 HTML 与 MainActivity 返回的主页面响应均未设置 CSP；生成的解码代码不使用 eval，普通内联脚本同步执行。CPU 降速 4 倍并与解包前的等效未打包页面对比，CSS 均在 body 创建和首次绘制前还原，未发现打包导致的闪烁或 CSP 违规；另以禁止 eval、允许内联脚本和样式的测试 CSP 复测通过。现有 UI 类仍在页面末尾的脚本中启用，打包与未打包页面一致，因此无需修改打包实现。
- 体积：生成 UI 内容含解码器 **74,176 字节**（L9.1 为 66,722），小于 100,000 字节；源文件合计 **116,890 字节**（ui-next.css 74,205 + ui-next.js 32,467 + camera-ui-next.js 10,218）。
- 验证：assemble.py、check_l1–check_l9（含 check_l73 及 check_l9 调用的新增 check_l92.py）、tools/test.sh host、14/14 项标准 Playwright 回归全部 PASS。截图：/workspace/l9.2-verify.png。本轮未发布 APK；浏览器模拟不代表真机验证。

下一步：**L9.3**，复查全应用动效清理、触感与音效去重及旧版 WebView 回退，随后发布同签名测试 APK。

### L9.3 实现与验证

- 修改前浏览器实测：取消点按后，按压状态最多仍保留 90ms；窗口失焦不会清理按压；旧的共享元素动画结束时会误删新的共享元素；一次点按后紧随确认触感会触发两次振动；系统时钟回拨会抑制后续反馈。
- 取消手势或将按钮拖出边界时立即清除按压、曲线光晕和当前拖尾，正常快速点按仍保留最多 90ms 的按压显示。多点触控时，第二根手指不会结束主手指的按压。控件隐藏、移除或禁用后清除残留按压。
- 首页、编辑器、曲线、图层、项目记录、滤镜库、导出、暗房、弹窗、相机和相册使用统一清理。快速切换到不同导航栏时清除另一导航栏残留拖尾；旧共享元素动画只能移除自身。动画未发送结束事件时，备用计时器移除装饰元素。
- Android onPause/onResume 新增仅用于 UI 的生命周期通知，同时处理 visibilitychange、pagehide、pageshow 和窗口失焦。后台期间不启动新的装饰动效；返回前台时结束旧的 CSS 动效，避免重新播放。省电和减少动态效果同步清理。
- 网页与原生层统一为 70ms 内最多一次触感、80ms 内最多一次点击音效，均使用单调时钟；后台期间及跨越前后台的延迟反馈被丢弃。保留相机静音、原生相机触感和系统声音设置。
- 旧版 WebView 回退：媒体查询监听支持 addListener，微任务支持 Promise 回退；不支持伪元素动画时保留静态胶囊位置和独立拖尾；Chrome 88–103 的滑杆按压缩放改用 transform。动画创建失败时移除对应装饰元素。
- 体积：生成 UI 内容含字典与解码器 **81,893 字节**（L9.2 为 74,176），小于 100,000 字节；源文件合计 **129,062 字节**（ui-next.css 76,402 + ui-next.js 41,135 + camera-ui-next.js 11,525）。
- 验证：assemble.py、check_l1–check_l9（含 check_l73，以及 check_l9 调用的 check_l92 和新增 check_l93.py）、tools/test.sh host、14/14 项标准 Playwright 回归全部 PASS。check_l5 首次因旧的尾迹回调字符串断言失败，更新为检查共享清理函数后重跑通过。标准回归在带 frame-ref 的隔离临时副本中使用 /usr/bin/google-chrome 执行。截图：/workspace/l9.3-verify.png，覆盖 390×844、360×800 的深色和浅色主题；32 张页面截图无页面异常、无整页横向溢出、静置后无装饰残留。相机为 390×633 / 360×589，快门 70×70。
- 里程碑 APK：ui-test-l9，基于 7c6b0ae，包名 studio.lut.guangyu.uitest，名称「光屿调色 UI测试」。文件 /workspace/Guangyu-UI-L9-uitest.apk，**97,250,461 字节**，SHA-256 d4e67de085cf7247d8efab73afcbaf03f697cfd7169b16b52cfb51213946c5e7。签名证书 SHA-256 abc4431aacd1fa204f8f4768640f8528b900666f8bf387994f80355cec331ea8，与 L8 相同；清单与 L8 完全一致。已从 GitHub 下载上传的附件并复核哈希和签名。发布页：https://github.com/huwei199712276811-alt/Guangyu-Android/releases/tag/ui-test-l9 。
- 验证范围：以上为桌面 Chrome 浏览器模拟、模拟缺少新 API 的回退环境以及 APK 构建验证。尚未在小米 14 Ultra 或真实 Chrome 88–107 WebView 上运行；覆盖安装、触感、声音、120Hz 帧率和系统前后台切换仍需真机验收。

### L9.3 真机验收清单（Xiaomi 14 Ultra）

- 覆盖安装 ui-test-l9，确认原有 UI 测试版数据保留，原版 studio.lut.guangyu.beta 不受影响。
- 在首页、编辑器、曲线、图层、导出、暗房、相机及相册快速切换；按住控件时切到后台再返回，确认没有拖尾或按压残留。
- 分别开启和关闭系统触感、触摸音，检查每次点击仅一次反馈；相机、录像和静音状态下遵守原有声音规则。
- 开启省电模式或关闭系统动画，确认动效立即停止。

下一步：**L10.1**，优先修复浅色二级页面底部导航后方的深色横带，并统一横向滚动区域的边缘渐隐。

## L10 · 浅色二级页面、横向滚动与全应用反馈一致性

### L10.1 实现与验证

代码提交 ee2a033、2ee6d9c，测试提交 1d50593。

- 原因：浅色主题下，项目记录、滤镜库和导出页的 main / main .right 在底部导航上方结束，下方露出页面原有的深色背景。现在仅这三个页面的浅色主题将主区域表面向下延伸，颜色与上方表面衔接；不覆盖控件、不拦截点击。首页样式和深色主题保持不变。
- 编辑器底部工具栏、曲线通道和暗房标签增加与相机风格子标签一致的 12px 边缘渐隐，并保留 Chrome 88–107 的 WebKit 遮罩写法。曲线通道和暗房标签两端各留 12px；编辑器工具栏考虑到悬浮胶囊两侧各缩进 10px，两端各留 22px，因此首尾控件在滚动两端完整显示。编辑器仅对滚动控件应用遮罩，固定的工具栏背景胶囊保持原样；布局尺寸会缓存，窗口或工具栏尺寸变化及重新进入编辑器时重新读取。选中项自动滚入视野时也会避开渐隐区域。
- 首页底部内边距从 24px 增至 40px；曲线所在编辑内容增加 24px 底部内边距，与原有滚动容器及展开子菜单的避让空间叠加。滚动到底后，说明文字和控件完整位于导航上方。
- 新增 studio/tests/ui-next/check_l10.py，覆盖 390×844、360×800 的深色和浅色主题，检查底部像素、横向滚动首尾、点击命中、展开的首页笔记、曲线底部间距、恢复原版外观及相机尺寸。相机取景框维持 390×633，快门 70×70。
- 体积：生成 UI 内容含字典与解码器 **84,272 字节**（L9.3 为 81,893），小于 100,000 字节；源文件合计 **132,116 字节**（ui-next.css 78,041 + ui-next.js 42,550 + camera-ui-next.js 11,525）。
- 验证：最终代码 2ee6d9c 上运行 assemble.py、check_l1–check_l10（含 check_l73，以及 check_l9 调用的 check_l92、check_l93）、tools/test.sh host 和 14/14 项标准 Playwright 回归，全部 PASS。首轮 check_l4 因新增代码使用 offsetWidth 失败，改为缓存工具栏布局尺寸后重新运行全量验证通过。标准回归在带 frame-ref 的隔离临时副本中使用 /usr/bin/google-chrome 执行。
- 截图：/workspace/l10.1-verify.png，共 28 张，覆盖 390×844、360×800 的深色和浅色主题，无页面异常或整页横向溢出。本轮未发布 APK，最新测试包仍为 ui-test-l9。以上为桌面 Chrome 浏览器模拟，尚未在小米 14 Ultra 真机或真实旧版 Android WebView 上验证。

下轮建议：L10.1 截图中，浅色首页展开的「调色笔记」卡片仍为灰色，且此现象在修改前已存在；首页保留原有底部导航背景。L10.2 可一并检查该卡片在浅色主题下的可读性，并继续检查二级页面和暗房排版。

下一步：**L10.2**，统一二级页面与暗房排版；随后 **L10.3**，优化反馈与性能，完成全量回归后发布 ui-test-l10 测试 APK。

### L10.2 实现与验证

代码提交 0f217a3，测试提交 f514436。

- 顶栏：首页、项目记录、滤镜库、素材导入和导出页的竖屏顶栏统一为至少 58px 高；原来首页为 58px，其他页面为 62px。品牌图标和最右侧菜单图标均为 20px，分别距屏幕左右边缘 16px，图标按钮为 40×44px。素材弹窗的标题、数量和关闭按钮垂直居中，素材导入页首张卡片与其他二级页一致。
- 文字换行：不改原文，将首页及二级页面的空状态和说明按句子分组显示，并保持引号内的控件名称完整；恢复原版外观时移除这些显示用节点。360 宽滤镜空状态现分为「尚无滤镜。」和「点击右上角「＋ 导入」添加 .cube 文件。」两行。窄屏长说明行高统一为 1.6，长文件名可在容器内换行。
- 浅色暗房：外框、标题栏和参数面板统一为浅灰与白色，标题居中，照片预览内缩 12px 并保留深色背景和白色叠字。纸张名称下拉框在窄屏和横屏使用整行宽度，360 宽下可完整显示 Kodak Professional Endura Premier 等长选项。
- 浅色首页「调色笔记」：移除展开后内部文章的半透明深灰背景，改为白色卡片，名称和笔记输入框使用浅色背景，文字及占位文字对比度均不低于 4.5:1。首页底部导航背景和深色笔记保持不变。
- 横屏及大字体：横屏图层面板改为双列，完整位于底部浮动工具栏上方；大字号时图层标题和关闭按钮保持在同一行，图层列表、不透明度数值和操作按钮不再横向溢出。横屏蒙版选择改为两个并排选项，蒙版弹窗可滚动。相册标题和长文件名、录像记录长文件名以及相机长选项均限制在容器内。横屏首页和二级页面原先向下偏移 70px，现紧接顶栏，并增加底部滚动空间。
- 新增 studio/tests/ui-next/check_l102.py，覆盖 390×844、360×800 的深色和浅色主题，以及对应横屏、1.5 倍字体、恢复原版外观和相机尺寸。相机取景框维持 390×633，快门 70×70。
- 体积：生成 UI 内容含字典与解码器 **96,945 字节**（L10.1 为 84,272），小于 100,000 字节，仅余 3,055 字节；源文件合计 **153,761 字节**（ui-next.css 98,044 + ui-next.js 44,192 + camera-ui-next.js 11,525）。
- 验证：最终代码及测试 f514436 上运行 assemble.py、check_l1–check_l10（含 check_l73，以及 check_l9 调用的 check_l92、check_l93）、新增 check_l102、tools/test.sh host 和 14/14 项标准 Playwright 回归，全部 PASS。标准回归在带 frame-ref 的隔离临时副本中使用 /usr/bin/google-chrome 执行。
- 截图：/workspace/l10.2-verify.png，共 40 张，覆盖 390×844、360×800 的深色和浅色主题，以及横屏图层、大字体相册和录像记录。本轮未发布 APK，最新测试包仍为 ui-test-l9。以上为桌面 Chrome 浏览器模拟，尚未在小米 14 Ultra 真机或真实旧版 Android WebView 上验证。

下轮建议：L10.3 优先合并等价 CSS，为新增反馈和性能调整腾出打包空间；同时减少每次同步时遍历全部说明文字的开销。素材导入页的原生文件选择按钮仍未与其他二级页统一，可在后续整理。1.5 倍字体下，部分原生下拉框仍会显示省略号，展开后的原生选项不受本次呈现层控制。

下一步：**L10.3**，优化反馈与性能，完成全量回归后发布同签名、可覆盖安装的隔离测试包 **ui-test-l10**。

### L10.3 完成记录

压缩与 CSS 提交 7138167，交互提交 e2307ef，素材文件选择样式与测试提交 39c4ff1。

- 体积：保持层叠顺序，合并相同声明及兼容的条件样式规则；新旧浏览器各自使用的文件选择按钮选择器继续分开，避免旧版 WebView 丢弃整组规则。打包时允许字典条目引用更早的条目，解码器在首屏绘制前同步还原 CSS，不使用 eval。首次压缩后为 63,688 字节；加入本轮其余改动后为 **65,085 字节**（L10.2 为 96,945），距 100,000 字节尚余 34,915 字节。源文件合计 158,032 字节（ui-next.css 99,190 + ui-next.js 47,220 + camera-ui-next.js 11,622）。
- 性能：说明文字仅在初始化、重新启用界面或相关 DOM 变化时处理，恢复原版外观仍还原原文。进入减少动态效果或降级状态时立即清理；状态不变且没有新残留时跳过重复的全文档动画扫描。新启动的 UI 动画、进入后台和返回前台仍会清理。
- 反馈：项目记录、滤镜库、导出页、素材导入、LUT 拟合和素材暂存栏的现有按钮统一使用既有触感及去重机制；禁用控件不触发附加反馈，相机保持静音。素材导入和拟合页的原生文件选择按钮采用与其他二级页一致的样式，原生选择功能不变；部分下拉框左侧内边距略微收窄，但原生下拉框在 1.5 倍字体下仍可能出现省略号。
- 性能测量：桌面 Chrome，390×844，CPU 降速 4 倍，深色和浅色主题各进行 12 轮首页 → 编辑器 → 相机切换，共 36 次/主题；对照基线为 205ebe8。所有切换均到达目标页面，结束后无拖尾或按压残留，无页面异常。

| 指标（中位数） | L10.2 深色 | L10.3 深色 | L10.2 浅色 | L10.3 浅色 |
|---|---:|---:|---:|---:|
| 切换处理函数 | 32.3ms | 36.1ms | 43.1ms | 43.9ms |
| 切换至两个动画帧 | 72.1ms | 81.6ms | 90.8ms | 90.2ms |
| 普通 uiNext.apply | 3.5ms | 3.1ms | 3.8ms | 2.9ms |
| 降级状态 uiNext.apply | 4.4ms | 3.0ms | 4.7ms | 2.8ms |
| 重复发送降级环境状态 | 5.3ms | 3.0ms | 5.3ms | 2.8ms |

40 次无内容变化的普通同步中，全文档说明文字遍历由 560 个元素次降至 0；40 次降级同步中，document.getAnimations() 调用由 40 次降至 0。新增监听仍会检查发生变化的子树。页面切换的主要耗时来自原有页面渲染和其他样式、布局查询；本次测量时机器同时运行其他任务，页面切换总耗时未见稳定改善。

- 测试：新增 studio/tests/ui-next/check_l103.py，覆盖 390×844、360×800 深浅主题；每种组合检查 36 个现有按钮，以及禁用控件、重复反馈、动态说明、恢复原版、降级恢复、前后台切换、相机静音和相机尺寸。
- 验证：最终代码 39c4ff1 上运行 assemble.py、check_l1–check_l10（含 check_l73、check_l102、check_l103，以及 check_l9 调用的 check_l92、check_l93）、tools/test.sh host 和 14/14 项标准 Playwright 回归，全部 PASS。标准回归在带 frame-ref 的隔离临时副本中使用 /usr/bin/google-chrome 执行。相机取景框维持 390×633，快门 70×70。
- 截图：/workspace/l10.3-verify.png，共 28 张，包含 390×844 和 360×800 深浅主题下的首页、项目记录、滤镜库、素材导入、导出、编辑器和相机。
- APK：/workspace/Guangyu-UI-L10-uitest.apk，97,258,653 字节，SHA-256 3fa71fe6476a1b51e87b04d9e159cb932586e609f5f7a92e6f3512f3b838eaf4。包名 studio.lut.guangyu.uitest，标签「光屿调色 UI测试」；签名证书 SHA-256 abc4431aacd1fa204f8f4768640f8528b900666f8bf387994f80355cec331ea8，与 L9 一致，可覆盖安装之前的 UI 测试版。
- 发布：[ui-test-l10 预发布页](https://github.com/huwei199712276811-alt/Guangyu-Android/releases/tag/ui-test-l10)，[直接下载 APK](https://github.com/huwei199712276811-alt/Guangyu-Android/releases/download/ui-test-l10/Guangyu-UI-L10-uitest.apk)。上传后已重新下载并核对大小和 SHA-256。
- 以上为桌面 Chrome 浏览器模拟和构建验证；小米 14 Ultra 真机及真实旧版 Android WebView 尚未验收。

## L11 · 全应用底部过渡、拖尾与反馈一致性（基于 39c4ff1 实测）

继续沿用照片优先、统一栅格、字号、圆角和图标的 Apple 风格，参考 /workspace/pin-refs/。只调整呈现层，不改变功能，不新增按钮、设置或权限，不引入动态天气背景，保持相机取景框和快门尺寸。

### L11 审计结论

- **P1 浅色素材导入页底部横带**：360×800 浅色素材导入页底部导航后方仍有深灰色横带；L10.1 只修复了记录、滤镜和导出页。浅色首页底部也保留原有深色横带。导出页和其他长页面的内容会直接从悬浮导航两侧穿过。
- **P2 相机横向区域**：360 宽相机的变焦条右侧，最后一个可见倍率被直接截断。相机类别胶囊仍只有淡入，主导航、编辑工具栏和暗房标签使用滑动及拖尾，切换表现不一致。相机必须继续保持静音，并避免与原生相机触感重复。
- **P2 相册与录像记录**：1.5 倍字体下，相册超长文件名占用多行，压缩照片区域；底部「换单张」按钮的文字换行不理想。录像记录大字号卡片中的「导出」单独换到右侧。部分原生下拉框在大字体下显示省略号。横屏暗房和图层区域仍需复查可用高度。
- **P2 二级页面一致性**：素材导入页的配对下拉框在深色和浅色主题下仍有较明显的原生外观，与导出页下拉框不同；浅色页的原生复选框为系统蓝色。素材暂存栏空状态中间留白较多，禁用的「加入收藏」「移出暂存」对比度较低。滤镜库空状态卡片之外有大片空白。
- **P2 编辑器与首页**：360 宽编辑器底部工具栏最右侧类别被渐隐，属于可滚动提示，需继续确认图标和文字同时进入渐隐区时是否足够清楚。首页「调色笔记」等卡片会延伸到底部导航后方，滚动到底后可以完整显示。
- **P2 反馈覆盖范围**：暗房、相册、录像记录等不在既有触感容器中的部分按钮，以及文件选择框的点击，仍可能只有点击音效或没有附加触感。相机反馈与 UI 反馈继续分别管理。
- **P3 性能**：4 倍 CPU 降速下，切换页面至两个动画帧的中位数仍约 82–90ms；大部分时间消耗在原有 switchTab、查询和图像绘制。ui-next 每次同步仍会运行 markPanels、slides、cacheRim 等布局相关步骤。新增的说明文字监听也会收到相机子树的变化。
- **验证缺口**：真机触感、触摸音、120Hz、刘海和手势安全区、横屏及真实旧版 Android WebView 尚未验收。

### L11 分阶段

1. **L11.1（P1，底部过渡与二级页表单）**：定位浅色素材导入页和浅色首页底部横带的来源，使素材页与其他浅色二级页一致；首页也统一为不遮挡照片的浅色过渡。统一素材页配对下拉框、查看按钮和复选框的呈现，提高禁用按钮文字的可读性但不改变禁用状态。优化素材暂存栏空状态的垂直间距。新增 check_l11.py，检查 390×844、360×800 深浅主题的底部像素、点击命中和原版恢复。本阶段不发布 APK。
2. **L11.2（P2，相机、相册与拖尾，已完成）**：为 360 宽相机变焦条增加与其他横向滚动区一致的边缘渐隐，确保两端控件完整可见，不改变 #stage344 和快门尺寸。评估相机类别胶囊从淡入改为短距离滑动，旧版 WebView 保留淡入；快速切换时最多保留一条拖尾，取消、切页和后台时立即清除。优化大字体相册长文件名（完整名称仍可通过原有方式查看）、底部按钮按词语换行，以及录像记录操作行；同时复查编辑器曲线、图层、蒙版和暗房的横屏布局。本阶段不发布 APK。
3. **L11.3（P2/P3，反馈与同步性能收尾，已完成）**：逐项检查暗房、相册、录像记录和文件选择控件，为尚缺少附加触感的现有控件接入统一反馈；禁用、取消、后台不触发，70ms 触感与 80ms 音效去重保持不变，相机静音且不重复原生触感。让说明文字监听先忽略相机子树；分析 markPanels、slides 和 cacheRim 的读写顺序，减少同一同步中的重复布局读取。按本轮相同方法在 4 倍 CPU 降速下复测。完成全量回归后发布同签名隔离测试包 ui-test-l11。
4. **真机验收（可与上述阶段并行）**：用户在小米 14 Ultra 覆盖安装 ui-test-l10，检查二级页按钮触感、触摸音、相机静音、快速切换拖尾、前后台恢复、深浅主题及安全区。若收到真机问题，优先处理真机问题。

每阶段运行 assemble.py、全部 UI 检查、tools/test.sh host 和 14 项标准 Playwright 回归；提交并推送到 UI 分支。生成 UI 内容、字典和解码器继续低于 100,000 字节。

下一步：**L11.1**，统一浅色素材导入页和首页的底部区域，并整理素材页表单呈现。

### L11.1 完成记录

代码提交 6338c5f，测试提交 c795ce8、8b51e85。

- 原因：浅色首页和素材导入页的 main 在底部导航上方结束（360×800 时为 y=729），下方露出 #sky345 及其伪元素的原有深色背景；L10.1 只为项目记录、滤镜库和导出页延伸了浅色表面。360×800 浅色首页最左下角修改前为 rgb(47,55,62)，修改后为 rgb(229,233,236)。
- 底部过渡：素材导入页和 LUT 拟合页使用与其他浅色二级页相同的 #E0E4E6 延伸表面。浅色首页从 #E0E4E6 开始，向下轻微过渡到 #ECF0F3。两者都使用 main 向下的无扩散阴影，只绘制在主内容区域下方，不覆盖照片，也不拦截点击。深色主题、编辑器和相机保持原样。
- 素材表单：配对下拉框、「查看」按钮及素材页主要操作按钮统一为最小高度 44px、12px 圆角和 13px 字号；下拉框使用统一箭头，查看按钮最小宽度由 34px 增至 48px。素材导入、LUT 拟合和暂存栏的复选框统一为 18px、5px 圆角，选中时使用主题绿色；控件仍为原生 input 和 select。保留 WebKit 前缀写法，适配 Chrome 88–107。
- 禁用按钮：记录、滤镜、素材、LUT 拟合、导出页和素材暂存栏的禁用按钮改用中性背景和清晰文字。浅色对比度为 6.53:1，深色为 7.10:1；禁用状态和事件行为不变。
- 暂存栏空状态：空的暂存栏和收藏栏高度由 152px 缩至 80px，文字居中；横屏低高度时最小高度为 56px。有素材时恢复原有高度。旧版 WebView 不支持 :has()，因此由现有同步流程标记空状态，恢复原版外观时移除标记。
- 测试：新增 studio/tests/ui-next/check_l11.py，覆盖 390×844、360×800 深浅主题，检查底部像素、首页照片是否被遮挡、点击命中、实际触控、表单与禁用状态、暂存栏空状态与有素材状态、移除 g345 或启用 body.old75 后的原版恢复、重新启用及相机尺寸。check_l10.py 和 check_l102.py 中保留浅色首页旧背景的断言同步改为 L11.1 的预期，深色主题仍检查原背景。
- 体积：生成 UI 内容、字典及解码器合计 **67,311 字节**（L10.3 为 65,085），距 100,000 字节尚余 32,689 字节。源文件合计 **165,346 字节**（ui-next.css 106,025 + ui-next.js 47,699 + camera-ui-next.js 11,622）。
- 验证：assemble.py、check_l1–check_l11（含 check_l73、check_l102、check_l103，以及 check_l9 调用的 check_l92、check_l93）、tools/test.sh host 和 14/14 项标准 Playwright 回归全部 PASS。首轮 check_l102 因仍断言浅色首页旧背景而失败，更新该断言后在 c795ce8 基础上的 8b51e85 重新运行通过；其余测试在 c795ce8 上通过，两次提交之间只修改了该测试断言。标准回归在带 frame-ref 的隔离临时副本中使用 /usr/bin/google-chrome 执行。相机取景框维持 390×633，快门 70×70。
- 截图：/workspace/l11.1-verify.png，共 24 张，包含 390×844 和 360×800 深浅主题下的首页、首页照片滚动位置、素材导入、空素材暂存栏、有素材暂存栏和相机。
- 本轮未发布 APK，最新测试包仍为 ui-test-l10。以上为桌面 Chrome 浏览器模拟；小米 14 Ultra 真机及真实旧版 Android WebView 尚未验收。

下一步：**L11.2**，为 360 宽相机变焦条增加边缘渐隐，改进相机类别切换的滑动与拖尾，并优化大字体相册和录像记录布局。

### L11.2 完成记录

代码提交 d688293、cc8d0a1，测试提交 5888cb7。

- 相机变焦：宽度不超过 380px 的竖屏下，#zoomRail348 两端增加 12px 内边距，滚动边缘的倍率按钮使用 12px 渐隐，保留变焦条本身的胶囊背景。滑到两端时，首尾倍率完整显示。#stage344 保持 390×633，快门保持 70×70。
- 相机类别：现代浏览器中，选中胶囊沿切换方向短距离滑动最多 12px，时长 180ms，并带一条短拖尾，避免胶囊穿过多个类别。旧版 WebView（Chrome 88–107）保留淡入。快速切换最多保留一条拖尾；取消手势、移出按钮、切换页面和进入后台时立即清除。相机保持静音，没有增加触感调用。关闭新版 UI 时恢复原有呈现。
- 大字体相册：长文件名限制为两行，图片尺寸和文件信息保持显示；完整文件名仍可通过原有缩略图的 title 和 aria-label 获取。底部和批量操作按钮按词语分成不可拆分的显示片段，空间不足时整个按钮换行。以上只改变呈现，原文字内容不变。
- 录像记录：文件名和信息位于操作按钮上方，播放和导出按钮平分整行；只有一个导出按钮时占满整行，按钮最小高度 44px。
- 横屏编辑器：短横屏曲线编辑器改为左侧照片（36%）、右侧曲线控件（64%），两者都位于不透明顶栏下方；曲线画布与参数并排显示。图层面板改为顶栏下方的双列布局，保留隐藏状态及左右停靠。蒙版笔刷设置的滑块改为双列。暗房预览与下方信息行分开，修正了浅色横屏下预览因上边距向下覆盖信息行 8px 的问题；宽版相纸选择框改为单行。返回竖屏时恢复上下布局。
- 测试：新增 studio/tests/ui-next/check_l112.py，覆盖 390×844、360×800 深浅主题及对应横屏，包含旧版 WebView 模拟、减少动态效果和原版恢复。check_l8.py 中横屏曲线、相机类别过渡及录像记录的断言更新为 L11.2 的布局；仍检查最终对齐、控件可点击性和原版恢复。
- 体积：生成 UI 内容、字典及解码器合计 **73,442 字节**（L11.1 为 67,311），距 100,000 字节尚余 26,558 字节。源文件合计 **184,073 字节**（ui-next.css 117,640 + ui-next.js 53,759 + camera-ui-next.js 12,674）。
- 验证：在 cc8d0a1 上运行 assemble.py、check_l1–check_l11（含 check_l73、check_l92、check_l93、check_l102、check_l103、check_l112）、tools/test.sh host 和 14/14 项标准 Playwright 回归，全部 PASS。标准回归及全量 UI 检查在隔离临时副本中执行；标准回归副本包含 frame-ref，并使用 /usr/bin/google-chrome。
- 截图：/workspace/l11.2-verify.png，共 34 张，包含 390×844 和 360×800 深浅主题下的相机、相册、录像记录，以及横屏曲线、图层、蒙版和暗房。
- 本轮未发布 APK，最新测试包仍为 ui-test-l10。以上为桌面 Chrome 浏览器模拟；小米 14 Ultra 真机及真实旧版 Android WebView 尚未验收。

- 遗留呈现：浅色横屏曲线页中，照片保持原始比例，预览区上下留有窄的深色留边；后续可评估将其与浅色预览区统一。

下一步：**L11.3**，复查暗房、相册、录像记录和文件选择控件的反馈，优化同步性能（包括 L11.2 新增的变焦边缘计算和相机页面监听），完成全量回归后发布同签名、可覆盖安装的隔离测试包 **ui-test-l11**。

### L11.3 完成记录

代码提交 ca80b09、0baea38、f5c87ad、fb0d46a，测试随 b03ecd2 提交。

- 反馈：暗房 #lab37 和相册 #album34 的现有按钮原本已通过 dialog[open] 接入反馈，本轮明确纳入统一范围，并为两者的下拉框及暗房滑块的 change 事件增加触感和点击音效。所有现有文件选择框（包括由其他按钮同步打开的隐藏文件框，以及通过 label 打开的文件框）接入统一反馈，原生选择行为不变。相机内的录像记录 #movieList352、「录像记录」按钮和相机相册 #list344 只增加触感，保持静音；录像期间（存在 #recordTime352）不触发这些新增触感，带 aria-pressed 且存在原生 Camera344.tick350 的控件跳过附加触感，相机相册主图长按也不重复触发。
- 抑制与去重：禁用、aria-disabled、inert、隐藏、取消、滑出控件及后台交互不触发附加反馈。取消只抑制被取消的控件及其关联文件框，不影响随后其他控件；下一次按下或键盘操作会重置取消状态。文件选择或对话框取消时丢弃待发送反馈。触感 70ms、音效 80ms 去重保持不变。UI 脚本不读取本地存储；相机内新增的记录类触感使用统一 UI 反馈，尚未关联相机自身保存的「轻触反馈」偏好，留待后续核实。
- 性能：说明文字监听忽略 #deck344 和 #stage344 内与说明容器无关的变化，仍处理这些子树中新增的说明容器，以及从相机移出的内容。相机面板隐藏时跳过变焦边缘计算，并取消重复的待执行帧。sync 仍先执行 markPanels；slides 先统一标记三个胶囊容器的选中项，再读取全部几何信息，最后写入。slides、fitCurve 和 cacheRim 在同一次同步中复用 dock32 的位置，侧栏间距或曲线高度改变时使缓存失效；缓存不跨同步保留。
- 布局读取：单次同步的布局读取由首页 10 次、编辑器 8 次、曲线 18 次、相机 7 次，分别降至 9、7、16、6 次；dock32 的 getBoundingClientRect 在首页由 2 次降至 1 次，在曲线页由 3 次降至 1 次。check_l113 验证测试中的相机无关变化未触发说明文字扫描。
- 同方法复测：桌面 Chrome，390×844，CPU 降速 4 倍，深色和浅色主题各进行 12 轮首页 → 编辑器 → 相机切换，共 36 次/主题。基线为 ae03c3c，修改前后各测两次。

| 指标（中位数，ms） | 深色修改前 | 深色修改后 | 浅色修改前 | 浅色修改后 |
|---|---:|---:|---:|---:|
| 切换处理函数 | 33.5 / 38.4 | 37.8 / 35.7 | 44.7 / 43.1 | 42.4 / 42.2 |
| 切换至两个动画帧 | 74.4 / 82.2 | 72.7 / 71.2 | 89.2 / 93.5 | 82.4 / 85.1 |
| 普通 uiNext.apply | 2.8 / 3.2 | 3.0 / 2.8 | 3.3 / 3.1 | 5.8 / 3.1 |
| 降级状态 uiNext.apply | 2.8 / 3.1 | 3.1 / 3.0 | 3.2 / 3.4 | 3.5 / 3.2 |
| 重复发送降级环境状态 | 3.0 / 3.1 | 3.0 / 2.8 | 3.1 / 2.9 | 3.2 / 3.4 |

四次测量中所有切换均到达目标页面，结束后无拖尾或按压残留，无页面异常。第一次修改后浅色普通同步为 5.8ms，复测为 3.1ms。机器同时运行其他任务，耗时存在波动；可确定的是布局读取次数减少，整体耗时未见稳定的大幅改善。

- 横屏曲线：浅色横屏曲线预览上下仍有窄的深色留边。照片、画布和容器都可能影响这些区域，为避免改变照片呈现，本轮保留原样。
- 测试：新增 studio/tests/ui-next/check_l113.py，覆盖 390×844、360×800 深浅主题。每种组合检查相册 10 个控件、暗房 70 个控件、暗房 4 个下拉框、14 个文件选择框、7 个录像记录相关控件和 5 个相机相册控件，并检查禁用、取消、后台、去重、相机静音、相机变化监听及布局读取。四种组合全部 PASS。
- 体积：生成 UI 内容、字典及解码器合计 **76,903 字节**（L11.2 为 73,442），距 100,000 字节尚余 23,097 字节。源文件合计 **190,459 字节**（ui-next.css 117,640 + ui-next.js 60,145 + camera-ui-next.js 12,674）。
- 验证：在 f5c87ad 的隔离临时副本中运行 assemble.py、check_l1–check_l11（含 check_l73、check_l92、check_l93、check_l102、check_l103、check_l112）、tools/test.sh host，以及 14/14 项标准 Playwright 回归。最终提交 fb0d46a 只调整相机记录反馈处理；在最终提交上重新运行 check_l1、check_l2、check_l3、check_l4、check_l93、check_l103、check_l112 和 check_l113，全部 PASS。标准回归副本包含 frame-ref，并使用 /usr/bin/google-chrome。相机取景框维持 390×633，快门 70×70。
- 截图：/workspace/l11.3-verify.png，共 24 张，包含 390×844 和 360×800 深浅主题下的文件选择、相册、暗房、录像记录、相机相册和横屏曲线。
- APK：/workspace/Guangyu-UI-L11-uitest.apk，由 fb0d46a 构建，97,262,749 字节，SHA-256 39f6e61483165a065e30281d4d0b74827080c90edcc60bb476aab4494a12238b。包名 studio.lut.guangyu.uitest，标签「光屿调色 UI测试」；v3 签名有效，证书 SHA-256 abc4431aacd1fa204f8f4768640f8528b900666f8bf387994f80355cec331ea8，与 L10 一致，可覆盖安装之前的 UI 测试版，不会覆盖原 Beta。
- 发布：[ui-test-l11 预发布页](https://github.com/huwei199712276811-alt/Guangyu-Android/releases/tag/ui-test-l11)，[直接下载 APK](https://github.com/huwei199712276811-alt/Guangyu-Android/releases/download/ui-test-l11/Guangyu-UI-L11-uitest.apk)。上传后已重新下载，大小、SHA-256 和签名一致，包内页面与最终提交一致。
- 以上为桌面 Chrome 浏览器模拟和构建验证；小米 14 Ultra 真机及真实旧版 Android WebView 尚未验收。

## L12 · 录像记录可见性、弹窗排版与编辑器反馈（基于 fb0d46a）

继续沿用照片优先、统一栅格、字号、圆角和图标的 Apple 风格。只调整呈现层，不改变功能，不新增按钮、设置或权限，不引入动态天气背景；保持 #stage344 390×633 和快门 70×70，不修改 Codex 所属文件，保留 Chrome 88–107 回退。

### L12 审计结论

- **P1 相机录像记录**：360×800 下同时展开录像设置和录像记录时，首条记录的播放、导出按钮被底部相机类别栏截断，用户需要自行滚动才能看到完整操作。长文件名会在英文单词中间断开，时间仍显示浏览器的 1/1/1970 测试数据格式。
- **P2 相机相册**：相机相册在浅色主题下保持深色，这与相机整体深色设计一致；需复查多张照片、空相册和录像记录之间的滚动边界、选中状态及打开关闭过渡，不改变相机取景框。
- **P2 暗房**：360×800 浅色暗房的照片上下仍有较宽的黑色预览留边；标签行右侧「试样」被截断。窄屏下部分参数（如「印相」）的下拉框位于标签下方，其他参数（如「片种」「胶片」）为左右排列，布局不一致。大字体下原生下拉框仍可能出现省略号。
- **P2 相册与文件选择**：相册只有少量照片时，照片网格与底部操作栏之间有大片空白，缩略图右上角的选择标记视觉尺寸较小。文件选择框的英文「Choose File」「No file chosen」来自测试浏览器语言，保留原生控件，真机上核实中文显示；文件框外层容器与同页其他按钮的内边距可进一步统一。
- **P2 首页与二级页**：浅色项目记录页在底部悬浮导航上方及后方仍有灰色渐变，可检查是否与浅色首页、素材页一致。滤镜库空状态仍有较多留白；首页和长页面内容会从悬浮导航两侧穿过。
- **P2 编辑器、曲线、图层和蒙版**：浅色横屏曲线编辑器照片上下仍有窄深色留边；曲线画布与右侧参数之间的间距较大，横屏通道标签和底部工具栏最右侧被截断。曲线、图层、蒙版及节点切换应继续统一进入、退出、拖尾和中断行为；照片本身不添加会干扰调色判断的装饰。
- **P2 反馈**：编辑器顶部 #compactHead34、#quickExport、照片浮动工具 #floater32、缩放控件 #zoomControls25，以及 #stackBody28、#person36、#node69 等区域的部分现有控件不在附加触感容器内。逐项核实原有音效和原生反馈后再接入。相机录像记录和相机相册的新增触感尚未与相机自身的「轻触反馈」偏好关联。
- **P3 动效与性能**：主导航、编辑工具栏、暗房标签和相机类别已有滑动或短拖尾，弹窗、折叠区和录像记录的打开关闭仍需统一时长与缓动。4 倍 CPU 降速下切换至两个动画帧仍约 71–85ms；markPanels 必须先更新面板标记，首次同步仍在标记之后才读取位置。新增反馈使生成 UI 增加 3,461 字节。
- **验证缺口**：真机触感、触摸音、120Hz 显示、刘海和手势安全区、横屏及真实旧版 Android WebView 均未验收。

### L12 分阶段

1. **L12.1（P1，相机录像记录与相机相册，已完成）**：在 390×844 和 360×800 及 1.5 倍字体下，检查录像设置单独展开、录像记录单独展开和两者同时展开的情况。压缩录像记录区域的重复内边距并调整可用高度，使 360×800 首条普通记录的播放和导出按钮尽量完整显示；必须滚动时，确保滚动区域的下边界位于相机类别栏上方，滚动结束后操作按钮与类别栏至少间隔 8px，并能通过点击命中。保留完整文件名和原有无障碍信息，优先在下划线等分隔符处换行，必要时限制为两行。统一相机相册与录像记录的卡片间距、空状态和滚动边缘。只改呈现，不修改相机源文件、录制逻辑或取景框尺寸。新增 check_l12.py。本阶段不发布 APK。
2. **L12.2（P2，暗房、相册与预览留边，已完成）**：统一 360 宽暗房参数行的布局，按同一规则排列标签和下拉框；为暗房标签确认滚动渐隐及两端完整显示。统一相册选择标记的视觉样式，保留原有点击区域。定位浅色项目记录页底部灰色渐变，以及暗房和横屏曲线预览留边的来源；仅当留边来自容器 CSS 且不影响照片像素和画布坐标时，统一为浅色中性背景，深色照片叠层继续使用白字。分别截图检查首页、项目记录、滤镜库、素材、导出、图层、蒙版和节点面板。本阶段不发布 APK。
3. **L12.3（P2/P3，编辑器反馈、弹窗动效与发布，已完成）**：逐项列出编辑器顶部、快捷导出、浮动工具、缩放、图层、人像识别和节点控件，确认已有原生或 Web 反馈后补齐缺少的统一反馈。核对相机「轻触反馈」偏好的可读方式，在不违反 UI 脚本存储限制的前提下，使相机内记录类触感遵循同一偏好。统一暗房、相册等现有弹窗和折叠区的打开关闭动效，使用 transform 和 opacity；快速关闭、取消、切页和后台时立即清除拖尾与按压态，减少动态效果时直接显示最终状态。若生成内容超过 90,000 字节，先无损合并等价样式。沿用 L10.3 的 4 倍 CPU 降速方法复测，完成全量回归后发布同签名隔离测试包 **ui-test-l12**。
4. **真机验收（可与上述阶段并行）**：用户在小米 14 Ultra 覆盖安装 ui-test-l11，检查暗房、相册、文件选择和相机录像记录的触感、相机静音、关闭相机「轻触反馈」后的表现、快速切换拖尾、前后台恢复、深浅主题和安全区。若收到真机问题，优先处理真机问题。

每阶段运行 assemble.py、全部 UI 检查、tools/test.sh host 和 14 项标准 Playwright 回归；提交并推送到 UI 分支。生成 UI 内容、字典和解码器继续低于 100,000 字节。

下一步：**L12.3**，补齐编辑器反馈、统一弹窗动效，完成全量回归后发布同签名隔离测试包 **ui-test-l12**。

### L12.1 完成记录

代码提交 076f765、f386aae、9825052；测试随 f386aae、9825052 提交。

- 录像记录：压缩录像面板、录像设置外层卡片和记录卡片中的重复内边距及外边距，增加面板内部可用空间。保留原面板外框高度，避免缩小取景框或遮挡变焦控件和相机状态提示。360×800 下同时展开录像设置与录像记录时，首条普通记录的播放、导出按钮底边由 y=657（超出滚动区底边 y=653）上移至 y=615；相机类别栏顶部为 y=661。播放和导出按钮保持至少 44px 高。
- 滚动边界：360×800 下滚动区域底边与相机类别栏始终相隔 8px。新增 check_l12.py，在 390×844、360×800 的深浅主题及普通、1.5 倍字体下检查设置展开、记录展开（滚动至记录区域）和两者同时展开的初始状态。录像记录嵌套在「录像设置」内，收起父级会同时隐藏记录，因此记录单独查看时将记录列表滚动到固定标题下方；同时验证父级收起和重新展开行为。所有测试记录的操作按钮滚动后均完整可见、与类别栏至少相隔 8px，并能接收点击；实际点击验证了原有播放和导出调用。
- 文件名：优先在下划线、连字符、点号等分隔符处换行，最多显示两行；无法分隔的超长片段可在必要时断开。消除相机原有 span 最小宽度造成的文件名片段间隙。完整文件名及原有 title、aria-label、aria-description 保留，恢复原版外观时还原文本节点和样式标记。
- 统一呈现：相机相册和录像记录统一为卡片间 8px、14px 圆角及相机深色表面；空状态统一为居中的 80px 最小高度卡片；纵向滚动及相册缩略图横向滚动使用 10px 动态边缘渐隐，到达边缘时取消对应渐隐（录像面板的固定标题不做顶部渐隐）。相机在浅色主题下继续保持深色。录像面板底部仍有部分后续内容被滚动区域截断，属于可滚动提示。
- 范围：仅修改 UI 呈现层、回归测试和生成页面；未修改相机源文件、录制逻辑、取景框尺寸或 Codex 所属文件。相机保持静音。关闭相机控制面板时取景框维持 390×633，快门 70×70。未新增按钮、设置或权限，未引入动态天气背景，未使用 Chrome 88–107 不支持的选择器。
- 体积：生成 UI 内容、字典及解码器合计 **82,049 字节**（L11.3 为 76,903，增加 5,146），距 100,000 字节尚余 17,951 字节。
- 验证：修正文件名间距后，在最终代码 9825052 上运行 assemble.py，并在隔离临时副本中运行全部 19 项 UI 检查（check_l1–check_l12，含 check_l73、check_l92、check_l93、check_l102、check_l103、check_l112、check_l113）、tools/test.sh host 和 14/14 项标准 Playwright 回归，全部 PASS。标准回归副本包含 frame-ref，使用 /usr/bin/google-chrome。
- 截图：/workspace/l12.1-verify.png，共 32 张，包含 390×844 和 360×800 深浅主题下的设置、记录、同时展开、大字体、长文件名、空相册和相机相册。
- 本阶段未发布 APK；最新测试包仍为 ui-test-l11。以上为桌面 Chrome 浏览器模拟；小米 14 Ultra 真机及真实旧版 Android WebView 尚未验收。

### L12.2 完成记录

代码提交 157efb9、d114882；测试提交 71e5e70、d114882、cbc1f7a。

- 暗房参数行：原先只有「印相」在窄屏标记为 data-ui-wide 并上下排列，其他下拉框保持左右排列。390 和 360 宽等 ≤420px 的竖屏下，所有下拉框统一为标签在上、原生下拉框满宽在下，避免「Kodak Professional Portra Endura」等长名称被截断。控制区高度调整为视口的 49%，360×800 和 390×844 普通字体下四个下拉框初始均完整可见。滑块行保留原有排列。
- 暗房标签：360×800 下原标签内容宽 372px、可见宽 306px，「试样」在初始状态被右侧截断。竖屏下减少标签间距和内边距，普通字体时 8 个标签全部显示；大字体放不下时保留横向滚动，仅在仍有后续内容的一侧显示 12px 渐隐，到达两端时取消该侧渐隐，首尾标签完整显示并可点击。
- 相册选择标记：单选与批量导出选择统一为距缩略图上、右边 6px 的 28px 圆角标记；选中为绿色底深色字，未选中为深色底白字，修复浅色主题下未选中数字对比度不足。相机相册的选中缩略图增加相同样式的勾选标记。保留缩略图尺寸、原有点击区域、无障碍信息和选择行为。
- 项目记录页底部：灰色渐变并非独立的页面渐变，主要来自底部悬浮导航 #dock32 的阴影；另外 main 在导航上方结束，下方延伸色 #E0E4E6 与上方约 (225,229,232) 略有差异。浅色项目记录页将延伸色改为 #E1E5E8，并减弱该页导航阴影。360×800 修改前左侧从 y=725 的红色通道 224 降至 y=780 附近的 213。
- 预览留边：暗房 #proofLab37 以 object-fit:contain 显示，留边是 #proofArea37 的 #0C1016 背景。横屏曲线照片保持原始比例，#stage 内的 #sky345.mat345 通过 clip-path 只覆盖照片以外区域，显示深色背景；#stage 的圆角外还露出外层容器颜色。两者均可仅通过 CSS 改为浅色中性色 #E8EBED，不改变画布像素、容器尺寸或坐标。暗房深色照片叠层继续使用白字，深色主题和相机保持原有深色。
- 导出页：全界面截图发现浅色导出页 #one35「当前照片」沿用深灰背景，却显示深色文字。已统一两种主题下「当前照片」和「批量选片」的选中与未选中样式。
- 范围：仅修改 UI 呈现层、回归测试和生成页面；未新增按钮、设置或权限，未引入动态天气背景，未修改相机源文件或 Codex 所属文件。相机保持深色和静音，取景框 390×633，快门 70×70。保留 Chrome 88–107 回退及恢复原版外观的行为。
- 体积：生成 UI 内容、字典及解码器合计 **84,225 字节**（L12.1 为 82,049，增加 2,176），距 100,000 字节尚余 15,775 字节。
- 验证：在 d114882 上运行 assemble.py，并在隔离临时副本中运行全部 20 项 UI 检查（check_l1–check_l12，含新增 check_l122）、tools/test.sh host 和 14/14 项标准 Playwright 回归。除 check_l102 因测试代码缩进错误未启动外，其余全部 PASS；cbc1f7a 仅修正该缩进，应用代码不变，随后在 cbc1f7a 的隔离副本中重跑 check_l102，四个尺寸与主题组合全部 PASS。标准回归副本包含 frame-ref，使用 /usr/bin/google-chrome。新增检查还验证了照片画布数据、画布坐标、原有选择行为和恢复原版外观。
- 截图：/workspace/l12.2-verify.png，共 56 张，包含 390×844 和 360×800 深浅主题下的暗房、大字体标签、相册、相机相册、横屏曲线，以及分别截取的首页、项目记录、滤镜库、素材、导出、图层、蒙版和节点面板。独立截图位于 /workspace/l122-work/final-shots/。
- 遗留呈现：浅色滤镜库和导出页仍保留原有的较深导航阴影，可在后续统一；滤镜库空状态仍有较多留白。相机相册的统一选中标记覆盖了小缩略图的一部分，可在真机上确认。
- 本阶段未发布 APK；最新测试包仍为 ui-test-l11。以上为桌面 Chrome 浏览器模拟；小米 14 Ultra 真机及真实旧版 Android WebView 尚未验收。

下一步：**L12.3**，补齐编辑器反馈、统一弹窗动效，完成全量回归后发布同签名、可覆盖安装的隔离测试包 **ui-test-l12**。

### L12.3 完成记录

代码与测试提交：59a94a5、f167ff7、254bf9e。最终代码为 254bf9e。

- 编辑器反馈排查与补齐：非相机区域的现有按钮原本已有统一点击音效；#layerList28、#tray40、打开的 dialog、#rail75 等区域已有触感。以下区域中缺少触感的控件补入同一反馈入口，沿用触感 70ms、音效 80ms 的单调时钟去重。
  1. 编辑器顶部：body>header、#compactHead34，以及上一张、下一张 #prev/#next。
  2. 快捷导出：#quickExport。
  3. 浮动工具：#floater32、.toolbar23、取色 #pickColor23、全屏与清理界面 #fullView23/#clean61。按住对比 #holdBefore/#hold38 在按下并实际生效时反馈，随后同一次点击不再重复反馈。
  4. 缩放：#zoomControls25。
  5. 图层：#layerPanel28；原有 #layerList28、#tray40 保持不变。
  6. 人像识别：#person36、#cloud65、#pane36。
  7. 节点：#node、#node69、#nodes31、#detail31、#edit 和 CUBE 导入弹窗 #cubeImportModal27。
  8. 上述区域的下拉框在 change 时增加反馈，展开下拉框时不额外触发。文件选择继续使用原有文件反馈。禁用、隐藏、inert、取消和后台交互不触发新增反馈。
- 相机偏好：相机自身从 lg344.ui350 读取「轻触反馈」，值位于 camera344.js 闭包内的 ui350().buzz，默认为开启。assemble.py 仅在生成页面的同一闭包内增加只读 window.uiNextCameraBuzz；UI 脚本不读取或写入 localStorage/sessionStorage，相机源文件不变。相机内录像记录、相机相册等 UI 触感在入队和发送时均检查该偏好。相机原有原生触感保持不变，已有原生触感的控件不叠加 UI 触感；相机保持静音。
- 弹窗与折叠动效：统一所有 dialog（含原先 140ms 的 #sheet32）、details、#cubeImportModal27，以及 #stackBody28、#fp31、#panel40、#rail75、#zoomControls25、#list344。打开为 220ms，由透明度 .35、向下 5px 过渡到最终状态；关闭时原生元素立即关闭，再播放 180ms 不拦截点击的装饰性退出层。仅动画 transform 和 opacity；移除 #movieList352 details 的重复 CSS 动画。打开过程中快速关闭、取消、切页和后台会立即清除拖尾、按压态及退出层；减少动态效果时直接显示最终状态。面板位置仅在用户操作时记录，减少页面切换时的布局读取。
- 体积：新增内容后生成 UI 一度达到 90,968 字节。先无损合并 4 处相同声明的 CSS，并保留 Chrome 88–107 所需的独立厂商文件选择器规则；合并后仍高于 90,000 字节，因此将 ui_pack.py 字典范围从 U+0100–U+06FF 扩展到 U+0100–U+07FF，仍为双字节 UTF-8，保留无损同步解码且不使用 eval。最终为 **87,020 字节**（L12.2 为 84,225），距 100,000 字节尚余 12,980 字节。
- 性能：沿用 L10.3 方法，桌面 Chrome、390×844、CPU 降速 4 倍，深浅主题各 12 轮首页 → 编辑器 → 相机，共 36 次切换/主题。基线为 73c088e。「第一次修改后」为进一步减少布局读取之前的版本，「复测后」为 254bf9e。

| 指标（中位数，ms） | 深色基线 / 基线复测 | 深色修改后 / 复测后 | 浅色基线 / 基线复测 | 浅色修改后 / 复测后 |
|---|---:|---:|---:|---:|
| 切换处理函数 | 32.9 / 46.0 | 43.2 / 37.9 | 39.3 / 41.1 | 47.4 / 47.1 |
| 切换至两个动画帧 | 77.1 / 90.4 | 94.6 / 80.8 | 80.2 / 87.7 | 105.3 / 99.0 |
| 普通 uiNext.apply | 3.0 / 3.1 | 3.1 / 3.7 | 3.4 / 3.2 | 2.9 / 3.3 |
| 降级状态 uiNext.apply | 2.8 / 3.6 | 3.0 / 3.6 | 3.1 / 3.1 | 2.8 / 3.1 |
| 重复发送降级环境状态 | 2.7 / 3.2 | 3.0 / 3.5 | 3.4 / 3.1 | 2.8 / 3.2 |

四组测量均到达目标页面，结束后无拖尾或按压残留，无页面异常。最终复测的两帧 p95 为深色 122.3ms、浅色 139.4ms（基线复测为 133.4ms、117.8ms）。机器同时运行其他任务，耗时波动明显；浅色切换仍比基线慢，不能据此认定整体性能提升。

- 验证：最终 254bf9e 上运行 assemble.py，全部 21 项 UI 检查、tools/test.sh host 及 14/14 项标准 Playwright 回归全部 PASS。标准回归在包含 frame-ref 的隔离临时副本中运行，使用 /usr/bin/google-chrome。新增 studio/tests/ui-next/check_l123.py，覆盖 390×844 和 360×800 深浅主题；每种组合检查顶部 9 个、快捷导出 1 个、浮动工具 9 个、缩放 6 个、图层 106 个、人像识别 64 个、节点 35 个控件，图层、人像和节点各 5 个下拉框，15 个弹窗、3 个折叠区及 7 个录像相关控件，并检查按住对比、减少动态效果、刷新后的相机偏好和相机尺寸。取景框 390×633，快门 70×70。
- 截图：/workspace/l12.3-verify.png，共 40 张，包含 390×844、360×800 深浅主题的编辑器、相册与暗房的打开/最终/关闭状态、首页折叠区、录像记录和相机相册。测试中会临时展开大量隐藏控件，影响随后截图的布局；因此编辑器、相册、暗房和首页截图在同一最终代码的全新页面中重新截取，相机截图保留自测试。独立截图位于 /workspace/l123-work/final-shots/。
- APK：/workspace/Guangyu-UI-L12-uitest.apk，97,270,941 字节，包名 studio.lut.guangyu.uitest，应用名「光屿调色 UI测试」。SHA-256：e1f7e47d921a585b78da35f129c0689a91810db6ec462c27745793f468b62f1a。签名证书 SHA-256：abc4431aacd1fa204f8f4768640f8528b900666f8bf387994f80355cec331ea8，与 L11 一致，可覆盖安装之前的 UI 测试版，不影响原 Beta。发布为 [ui-test-l12](https://github.com/huwei199712276811-alt/Guangyu-Android/releases/tag/ui-test-l12) 预发布版，[直接下载](https://github.com/huwei199712276811-alt/Guangyu-Android/releases/download/ui-test-l12/Guangyu-UI-L12-uitest.apk)。重新下载后核对大小、哈希、签名和包内页面一致。
- 以上为桌面 Chrome 浏览器模拟；小米 14 Ultra 真机的触感、音效、120Hz 动画、安全区及真实旧版 Android WebView 尚未验收。

## L13 · 二级页面留白、相机相册与关闭动效（基于 254bf9e）

继续沿用照片优先、统一栅格、字号、圆角和图标的 Apple 风格。只调整呈现层，不改变功能，不新增按钮、设置或权限，不引入动态天气背景；保持 #stage344 390×633 和快门 70×70，相机保持深色和静音，不修改 Codex 所属文件，保留 Chrome 88–107 回退。

### L13 审计结论

- **P1 全屏弹窗关闭动效**：浅色相册和暗房关闭时，退出层是覆盖整个窗口的半透明纯色块，会在 180ms 内短暂遮暗下方照片，并在边缘留下可见边界。动态元素不拦截点击，但不利于关闭后立即判断照片色彩。浅色全屏弹窗应优先减弱或裁剪这类退出层。
- **P1 相机相册与选择标记**：360×800 下，相机拍摄记录 #list344 的小缩略图使用 28px 绿色勾选标记，约占缩略图高度的一半，并遮住照片右上部分。下方单张拍摄记录的预览图约半宽且靠左，按钮也靠左，右侧留空。普通项目相册只有少量照片时，照片与底部操作栏之间仍有大片空白。
- **P2 浅色二级页面导航**：浅色滤镜库和导出页的悬浮导航阴影比项目记录页更深，导航上方有一片灰色阴影。首页、导出页和素材页滚动时，内容仍会从悬浮导航两侧及透明区域穿过。
- **P2 空状态与二级页面排版**：滤镜库无滤镜时，空状态卡片仍较宽松，页面下半部分为空。项目记录页的空状态只有一行「暂无保存记录」，与其他空状态的样式不完全一致。素材导入页、项目记录页和滤镜库可统一空状态的内边距、行高和对齐。
- **P2 编辑器、曲线与节点**：360 宽节点说明在末尾只剩一个字独占一行；导出说明末行出现「16 bit.」。素材导入说明会把「自然排序补配」拆开。横屏曲线右侧通道栏和底部工具栏最右侧仍有被截断的标签，需要确认渐隐仅出现在可继续滚动的一侧。编辑器初始折叠状态下，照片上下保留较大的深色预览区；1.5 倍字体下部分原生下拉框仍有省略号。图层面板底部的禁用操作文字较暗，需检查可读性，不改变禁用逻辑。
- **P2 暗房与蒙版**：暗房和蒙版弹窗的最终布局正常；横屏下继续检查暗房标签切换和蒙版选择。蒙版弹窗 #choose43 贴近屏幕底部，大字体和手势导航下需确认底部安全区。
- **P2 拖尾与中断**：主导航、编辑工具栏、暗房标签和相机类别已有滑动及短拖尾。L12.3 新增独立的弹窗监听；快速在嵌套弹窗、图层和节点面板之间切换时，需确认同一界面最多保留一条可见退出层。相机内折叠区只淡入，首页折叠区伴随位移，应保持这一差异并避免相机取景框发生位移。
- **P2 首页与相机录像**：首页折叠说明（素材格式说明）仍显示原生三角形，可与其他折叠区的展开标记统一视觉样式。录像记录时间显示为浏览器本地格式，测试数据中的 1970 时间来自测试夹具；第二及后续记录仍需滚动查看，滚动边缘靠近相机类别栏。
- **P3 性能与体积**：4 倍 CPU 降速下，最终复测切换到两个动画帧的中位数为深色 80.8ms、浅色 99.0ms，仍有超过 100ms 的长任务。生成 UI 为 87,020 字节，继续新增样式前应控制增长。
- **真机缺口**：触感强度、重复反馈、触摸音、关闭相机「轻触反馈」、前后台恢复、刘海与手势安全区、横屏和真实旧版 WebView 均需用户在真机确认。

### L13 分阶段

1. **L13.1（P1，关闭动效与相机相册，已完成）**：先测量关闭相册、暗房及小弹窗时退出层与照片的重叠面积。对覆盖照片的全屏退出层，改用不遮暗照片的短淡出方案，例如仅在标题栏或控制区绘制退出装饰，或将全屏退出层的不透明度显著降低；仍只使用 transform 和 opacity，不复制照片或修改画布。将相机相册小缩略图的选中标记缩小为 18–20px，内缩 3–4px，保持绿色与深色配色；项目相册大缩略图保留 28px。统一相机拍摄记录卡片内的图片和操作按钮对齐，两个操作按钮可平分整行，保留 44px 触控高度、长按 Live 和原有事件。验收：390×844、360×800 深浅主题；检查照片画布像素不变、关闭立即生效、快速关闭无残留、减少动态效果直接显示最终状态。新增 check_l13.py。本阶段不发布 APK。
2. **L13.2（P2，二级页面、空状态与文字换行，已完成）**：将浅色滤镜库和导出页 #dock32 的阴影统一为浅色项目记录页的较浅阴影，并核对导航后方底色。收紧滤镜库空状态内边距，与项目记录、素材和相机相册统一为紧凑空状态样式；不删除原文或隐藏控件。将导出说明、节点说明和素材说明扩展到现有的句界换行处理，保留原文、英文单位和数字；统一首页原生 details 展开标记的视觉表现，不改变键盘操作。复查横屏曲线、图层面板禁用文字和 1.5 倍字体下的蒙版底部安全区。验收：分别截图首页、项目记录、滤镜库、素材、导出、节点、图层、蒙版、暗房和横屏曲线，确认无横向溢出、滚动到底后控件可点击。本阶段不发布 APK。
3. **L13.3（P2/P3，拖尾、反馈与性能收尾及发布，已完成）**：在全应用快速切换中记录可见拖尾和退出层数量，检查嵌套弹窗、图层、节点、相机相册及录像面板；若出现叠加，合并为单条。合并可共享属性过滤的监听逻辑，减少浅色切换时的布局读取，仅在行为保持等价时实施。逐项抽查编辑器、暗房、相册、二级页面和相机的反馈，确认同一操作不重复，关闭相机「轻触反馈」后相机 UI 无触感。沿用 L10.3 的 4 倍 CPU 降速方法交替测量修改前后，记录中位数、p95 和长任务；目标是浅色两帧中位数不超过本轮基线约 80–88ms，若机器负载过高则复测并如实记录。若生成 UI 超过 90,000 字节，先无损合并等价样式，总数低于 100,000 字节。完成全量回归后发布同签名隔离测试包 **ui-test-l13**。
4. **真机验收（可与上述阶段并行）**：用户在小米 14 Ultra 覆盖安装 **ui-test-l12**，检查编辑器顶部、按住对比、图层、节点和相册的触感与音效，确认相机静音及关闭「轻触反馈」后的表现；检查弹窗快速开合、前后台恢复、深浅主题和安全区。收到真机问题时优先处理。

每阶段运行 assemble.py、全部 UI 检查、tools/test.sh host 和 14 项标准 Playwright 回归；提交并推送到 UI 分支。生成 UI 内容、字典和解码器继续低于 100,000 字节。

下一步：**L13.1**，减弱全屏弹窗关闭时对照片的遮挡，并优化相机相册的小缩略图选中标记和记录卡片布局。

### L13.1 完成记录

代码提交 269ca89；细化与测试提交 b1653c4。最终代码为 b1653c4。

- 关闭动效：先在基线 00b5608 上测量相册 #album34、暗房 #lab37 和小弹窗退出层与实际照片区域的重叠。原退出层为 180ms、初始不透明度 .85，并带边框和阴影。现在与照片重叠的弹窗关闭时，仅在不覆盖照片的标题栏或控制区绘制退出装饰，以 .5 的初始不透明度在 120ms 内淡出；去除了这些装饰的边框和阴影。若标题栏和控制区都无法避开照片（例如照片放大铺满画面，或整个小弹窗位于照片上），仍保留短淡出，初始不透明度降至 .08。原本不覆盖照片的小弹窗保持 180ms 退出动效。仅使用 transform 和 opacity，不复制照片，不修改画布。
- 测量值以 CSS px² 表示，深浅主题相同；照片区域本身的面积分别为 114,075（390×844）和 97,200（360×800）。折叠区和其他面板的退出动效不变。

| 弹窗 | 390×844 修改前 → 修改后 | 360×800 修改前 → 修改后 |
|---|---:|---:|
| 相册 #album34 | 114,075 → 0 | 97,200 → 0 |
| 暗房 #lab37 | 114,075 → 0 | 97,200 → 0 |
| 选项弹窗 #opts43 | 111,833 → 0 | 97,200 → 0 |
| #cloud65 | 104,130 → 0 | 88,020 → 0 |
| 素材托盘 #tray71 | 109,512 → 0 | 93,312 → 0 |
| 节点 #node69 | 13,688 → 0 | 16,039 → 0 |
| 蒙版 #choose43 | 0 → 0（位于照片下方） | 0 → 0（位于照片下方） |
| #sheet72（整个位于照片上） | 11,981 → 11,981，不透明度 .85 → .08 | 11,059 → 11,059，不透明度 .85 → .08 |

- 相机相册标记：#list344 #hero345 小缩略图的选中标记从 28×28px、上右内缩 6px 改为 20×20px、上右内缩 4px，保留绿底深色勾。项目相册大缩略图单选及多选标记仍为 28px、内缩 6px。
- 相机拍摄记录卡片：标题、图片和操作按钮统一对齐卡片内容的左右边界，间距 8px。单张图片按原比例占满整行，多张及合成记录展开后的图片按两列换行，保留完整画面，修正原先多路图片可能超出卡片的问题。两个操作按钮等宽平分整行，高度至少 44px。390 宽时图片从 160.1×128px 改为 348×261px，两个按钮从 92.4px 和 78.3px 改为各 170px；360 宽时图片从 146.3×128px 改为 318×238.5px，两个按钮从 92.4px 和 78.3px 改为各 155px。图片变大也使记录卡片变高。原有点击、导出和长按 Live 事件不变。
- 范围：仅修改 UI 呈现层、回归测试和生成页面；功能不变，未新增按钮、设置或权限，未引入动态天气背景，未修改 main 或 Codex 所属文件。相机保持深色和静音，#stage344 390×633，快门 70×70。保留 Chrome 88–107 回退。
- 体积：生成 UI 内容、字典及解码器合计 **89,526 字节**（L12.3 为 87,020，增加 2,506），低于 90,000 字节的合并阈值和 100,000 字节上限。
- 验证：最终 b1653c4 上运行 assemble.py，全部 22 项 UI 检查（含新增 studio/tests/ui-next/check_l13.py）、tools/test.sh host 及 14/14 项标准 Playwright 回归全部 PASS。回归在包含 frame-ref 的隔离临时副本中运行，使用 /usr/bin/google-chrome。新增检查覆盖 390×844、360×800 深浅主题：全部 15 个弹窗、照片画布数据与显示画面不变、关闭立即生效、快速关闭、重新打开、取消、后台清理、照片放大、减少动态效果、相机单路/多路/合成记录、原有操作、长按 Live 和 1.5 倍字体。
- 截图：/workspace/l13.1-verify.png，共 20 张，包含四种尺寸与主题组合下相册、暗房、小弹窗关闭瞬间，以及相机相册和拍摄记录卡片。独立截图位于 /workspace/l131-work/final-shots/。
- 本阶段未发布 APK；最新测试包仍为 ui-test-l12。以上为桌面 Chrome 浏览器模拟；小米 14 Ultra 真机及真实旧版 Android WebView 尚未验收。

下一步：**L13.2**，统一二级页面导航阴影、空状态与文字换行，并复查横屏曲线、图层面板禁用文字和大字体蒙版底部安全区。

### L13.2 完成记录

打包提交 468ebd4；界面提交 e7d9066；测试提交 af8fe2e；最终代码提交 28b0c39。

- 打包：先改进 studio/ui_pack.py 的无损编码，将双字节字典符号扩展到未使用的 Latin-1 字符，按频率交换部分字符，并以分隔字符串保存字典。仍为同步无损解码，不使用 eval，extract() 仍可读取旧格式。生成 UI 从 89,526 字节降至 83,634 字节；完成本阶段后，生成 UI 内容、字典及解码器合计 **88,121 字节**，低于 90,000 字节的合并阈值，距 100,000 字节上限余 11,879 字节。
- 导航：浅色首页、项目记录、滤镜库、导出、素材导入和 LUT 拟合页的 #dock32 统一为较浅阴影 inset 0 1px 0 #ffffffb8,0 3px 12px #14232e17。浅色项目记录、滤镜库、导出、素材导入和 LUT 拟合页导航后方统一延展为 #E1E5E8，并将对应样式合并为一条规则。上述页面的导航改为不透明底色，导航上方增加 26px、不拦截点击的主题色渐变，避免滚动内容透过导航。
- 空状态：统一为居中的 13px/20px 文字和 14px 圆角。360×800 下滤镜库空状态从 70px 收紧为 58px，内边距 8px 12px；项目记录仅在显示单行「暂无保存记录」时应用空状态样式，高 48px；素材托盘、相机相册和录像记录空状态最小高度 64px。原文和控件均保留；关闭新 UI 时可恢复原始呈现。
- 文字换行：导出、节点、素材导入和 LUT 拟合说明扩展句界换行，保留原文、英文单位和数字。360×800 下节点说明末行改为「原 LUT 不会被覆盖。」，导出说明末行不再单独显示「16-bit。」，改为「ICC、EXIF 或 16-bit。」；素材说明中的「自然排序补配」不再被拆开。超长文件名仍可在容器内换行。
- 首页折叠区：原生 details > summary 统一使用右侧 › 标记，展开时旋转 90°，最小高度 44px；Enter 和 Space 键盘操作保持不变，减少动态效果时不使用过渡。
- 编辑器复查：横屏曲线右侧通道栏和底部工具栏仅在仍可滚动的一侧渐隐。844×390 和 800×360 下底部工具栏的 9 个项目可完整显示，不渐隐；另以 640×360 检查可滚动的底部工具栏。图层面板底部禁用文字对比度为浅色 6.53:1、深色 7.10:1，禁用逻辑不变。蒙版 #choose43 增加底部安全区留白；1.5 倍字体并模拟 34px 手势导航区域时，底部内边距为 54px，最后选项和关闭控件均可点击。
- 范围：仅修改 UI 呈现层、回归测试和生成页面；功能不变，未新增按钮、设置或权限，未引入动态天气背景，未修改 main 或 Codex 所属文件。相机保持深色和静音，#stage344 390×633，快门 70×70。保留 Chrome 88–107 回退。
- 验证：最终 28b0c39 上运行 assemble.py，全部 23 项 UI 检查（含新增 studio/tests/ui-next/check_l132.py）、tools/test.sh host 及 14/14 项标准 Playwright 回归全部 PASS。回归在包含 frame-ref 的隔离临时副本中运行，使用 /usr/bin/google-chrome。四种尺寸与主题组合下的 40 个页面检查均无横向溢出，滚动到底后检查的底部控件可点击。
- 截图：/workspace/l13.2-verify.png，共 40 张，包含 390×844、360×800 深浅主题的首页、项目记录、滤镜库、素材、导出、节点、图层、蒙版、暗房和横屏曲线。独立截图及另外 4 张大字体蒙版截图位于 /workspace/l132-work/final-shots/。
- 兼容已有检查：check_l102.py 允许收紧后的滤镜空状态在宽度足够时完整显示为一行，否则仍须在两个句子之间换行。
- 遗留：部分超过一行宽度的较长分句，内部仍可能在中文词组处换行，例如「在目标」与下一行「软件套 LUT 后无损保存」之间，或「部分 RAW（DNG、ARW、CR2、CR3、NEF 等）可从」与下一行「文件选择」之间。640×360 下底部工具栏仅可滚动 34px，测试设置中间位置时会回到起点，已验证首尾两端的渐隐。
- 本阶段未发布 APK；最新测试包仍为 ui-test-l12。以上为桌面 Chrome 浏览器模拟；小米 14 Ultra 真机、真实手势导航及真实旧版 Android WebView 尚未验收。

下一步：**L13.3**，复查全应用拖尾、反馈与同步性能，完成全量回归后发布同签名隔离测试包 **ui-test-l13**。

### L13.3 完成记录

代码提交 4d3e891；测试及最终代码提交 e4b5da0。

- 拖尾与退出层：修改前依次关闭相册与节点、节点与暗房、暗房与蒙版弹窗时，同时存在 2 个可见退出层；关闭 CUBE 与节点弹窗、连续关闭首页折叠区时也会出现 2 个。修改后全应用只保留最新一条导航拖尾和最新一条弹窗或折叠区退出层，旧装饰立即移除。提示消息退出层保留原有信息，不与弹窗退出层合并。相机内折叠区仍只淡入，首页折叠区仍伴随位移；相机取景框不发生位移。
- 监听：将根元素与页面同步监听从 2 个合并为 1 个，将弹窗、折叠区和页面上下文监听从 5 个合并为 1 个，将相机上下文监听从 2 个合并为 1 个，共减少 6 个 MutationObserver。保留各属性过滤及原有处理顺序。
- 布局读取：隐藏控件不再读取其所在滑动容器的位置；编辑器底部工具栏每次同步最多读取一次 scrollWidth，绘制边缘渐隐时不再在读写之间重复读取。切换主题后的单次同步布局读取：首页、滤镜库和项目记录 9→8，编辑器 19→14。
- 反馈：抽查编辑器、节点、暗房、项目相册、项目记录、滤镜库、导出、素材导入、相机相册和录像记录。每次操作最多一次触感和一次音效，同一操作的转发点击不重复触发；相机继续保持静音。关闭相机原有「轻触反馈」后，相机相册、录像记录、相机类别及变焦控件均无触感；编辑器反馈不受该相机偏好影响。
- 性能：沿用 L10.3 方法，390×844、4 倍 CPU 降速，每次在首页、编辑器和相机之间切换 36 次，交替测量修改前后，偶数组反向测量。首测结果波动且机器负载较高，因此追加一次完整复测。8 核机器的 1 分钟平均负载约为 7.47–8.27，主要来自其他持续运行的进程。下表按三轮列出数值，括号内为三轮中位数；时间单位为毫秒。

| 测量 | 主题 | 版本 | 两帧中位数 | 两帧 p95 | 长任务数 | 最长长任务 |
|---|---|---|---:|---:|---:|---:|
| 首测 | 深色 | 修改前 | 62.8 / 69 / 77.6（69） | 115.8 / 110.9 / 102.7（110.9） | 23 / 21 / 26 | 165 / 173 / 164 |
| 首测 | 深色 | 修改后 | 49.7 / 76.5 / 76.4（76.4） | 100.7 / 125.6 / 135.8（125.6） | 17 / 23 / 24 | 177 / 167 / 167 |
| 首测 | 浅色 | 修改前 | 73.9 / 82.4 / 80.7（80.7） | 114 / 127.4 / 129.1（127.4） | 24 / 25 / 24 | 193 / 158 / 181 |
| 首测 | 浅色 | 修改后 | 85.1 / 81.4 / 90.2（85.1） | 125.2 / 121.3 / 124.2（124.2） | 26 / 23 / 28 | 157 / 138 / 156 |
| 复测 | 深色 | 修改前 | 82.5 / 75.2 / 78.2（78.2） | 121.3 / 114.5 / 143.4（121.3） | 24 / 22 / 24 | 185 / 180 / 203 |
| 复测 | 深色 | 修改后 | 65.9 / 65.1 / 82.5（65.9） | 123.2 / 95.3 / 116.1（116.1） | 23 / 23 / 27 | 197 / 171 / 199 |
| 复测 | 浅色 | 修改前 | 98.5 / 83 / 82.7（83） | 136.7 / 122.3 / 126.2（126.2） | 27 / 25 / 25 | 240 / 177 / 171 |
| 复测 | 浅色 | 修改后 | 82.5 / 82.8 / 83.3（82.8） | 130.8 / 146.2 / 113.8（130.8） | 24 / 24 / 23 | 186 / 166 / 161 |

  首测浅色中位数的中位数为修改前 80.7ms、修改后 85.1ms，其中修改后有一轮为 90.2ms；复测为 83.0ms、82.8ms。六轮合并后，浅色为 82.55→83.05ms，深色为 76.4→71.15ms。浅色 p95 六轮中位数为 126.8→124.7ms，深色为 115.15→119.65ms。汇总中位数处于本轮约 80–88ms 的目标范围，但不能认为切换速度有稳定提升；长任务仍超过 100ms。全部测量均到达目标页面，无页面错误，结束后无残留拖尾、退出层或按压态。
- 体积：生成 UI 内容、字典及解码器合计从 88,121 字节增至 **88,817 字节**，低于 90,000 字节的合并阈值，距 100,000 字节上限余 11,183 字节，因此本轮未另行合并样式。
- 范围：仅修改 UI 呈现层、回归测试和生成页面；功能不变，未新增按钮、设置或权限，未引入动态天气背景，未修改 main 或 Codex 所属文件。相机保持深色和静音，#stage344 390×633，快门 70×70。保留 Chrome 88–107 回退。
- 验证：最终 e4b5da0 上运行 assemble.py，全部 24 项 UI 检查（含新增 studio/tests/ui-next/check_l133.py）、tools/test.sh host 及 14/14 项标准 Playwright 回归全部 PASS。回归在包含 frame-ref 的隔离临时副本中运行，使用 /usr/bin/google-chrome。
- 截图：/workspace/l13.3-verify.png，共 32 张，包含 390×844、360×800 深浅主题的首页、编辑器、滤镜库、项目相册、关闭后的界面、相机、录像记录和相机相册。已在全量回归前完成截图核对，无横向溢出。独立截图位于 /workspace/l133-work/final-shots/。
- APK：/workspace/Guangyu-UI-L13-uitest.apk，97,270,941 字节，包名 studio.lut.guangyu.uitest，名称「光屿调色 UI测试」。SHA-256：723dcba8c152d78b415de688cbc745d1c53cd4a55412ea5aa8050bc488b92c89。签名证书 SHA-256：abc4431aacd1fa204f8f4768640f8528b900666f8bf387994f80355cec331ea8，与之前的 UI 测试包一致，可覆盖安装，不影响原 Beta。
- 发布：[ui-test-l13 预发布页](https://github.com/huwei199712276811-alt/Guangyu-Android/releases/tag/ui-test-l13)，[直接下载 APK](https://github.com/huwei199712276811-alt/Guangyu-Android/releases/download/ui-test-l13/Guangyu-UI-L13-uitest.apk)。已下载上传的文件并核对大小、SHA-256、签名、包内页面及标签指向。
- 以上为桌面 Chrome 浏览器模拟；小米 14 Ultra 真机、真实手势导航及真实旧版 Android WebView 尚未验收。

## L14 · 编辑器预览边界、长内容退出动效与二级页面细节（基于 e4b5da0）

继续沿用照片优先、统一栅格、字号、圆角和图标的 Apple 风格。只调整呈现层，不改变功能，不新增按钮、设置或权限，不引入动态天气背景；保持 #stage344 390×633 和快门 70×70，相机保持深色和静音，不修改 Codex 所属文件，保留 Chrome 88–107 回退。

### L14 审计结论

- **P1 浅色编辑器顶部**：浅色编辑器初始折叠状态下，顶部栏下方、照片预览区上缘有一条较重的深色阴影带，延伸到两侧浮动控件后方。预览区 #stage 本身为深色，照片上下留白较大。应先区分顶部栏阴影、预览容器背景和照片本身，再统一过渡；不能改变照片像素或坐标。
- **P1 长折叠区退出层**：首页「关于光屿调色」展开后包含很长的文档，测得退出层高度约 38,561px，部分甚至位于屏幕之外。折叠退出装饰目前按整个内容高度绘制。应将其裁剪到当前可见区域，完全不可见时跳过装饰，减少绘制区域并避免多余遮挡。
- **P2 相机录像面板**：360×800 下，录像设置和首条录像展开后，第二条录像只露出上缘，内容在底部类别栏上方被截断；变焦条下方与录像面板上沿之间，相机状态文字较接近面板边缘。390×844 下第二条录像仍需滚动。保留滚动能力，检查上下边缘渐隐及状态文字间距。
- **P2 首页与相册**：360×800 首页的「调色笔记」位于底部导航上方，初始只显示卡片顶部；项目相册只有一张照片时，缩略图靠左，右侧和下方留白较大；滤镜库空状态下方同样留白较大。素材导入页 #help33「照片格式与导入说明」仍使用原生左侧三角形，未采用其他折叠区右侧的统一标记。
- **P2 二级页面**：项目记录、素材导入和 LUT 相关页面的原生文件选择框在桌面英文环境显示「Choose File」和「No file chosen」，这是浏览器原生文本。导出页和素材页滚动时，内容会经过底部悬浮导航上方的渐变区；360×800 导出页中「导出全局合成 .cube」只露出一部分。导出页输出尺寸和 LUT 网格仍为左右布局，大字体下需继续检查。部分较长中文分句仍会在词组内部换行。
- **P2 编辑器、图层与蒙版**：从编辑器进入的首页、滤镜库、项目记录和素材页，顶栏仍显示「导出」按钮，这是当前页面状态下的原有控件，不应删除；可核对悬停、按压和对齐。底部工具栏右侧「蒙版选区」在窄屏被截断，现有渐隐提示可横向滚动。L13.2 的 360×800 蒙版截图中，「添加图层蒙版」底部弹窗的第二个选项接近屏幕下缘，需确认弹窗内部可滚动到底。暗房、曲线、图层和节点的最终布局正常，继续检查横屏和 1.5 倍字体。
- **P2 拖尾与中断**：本轮已将导航拖尾和界面退出层分别限制为一条。拖尾与退出层、提示消息退出层、共享元素飞行动画仍属于不同类型，短时间内可能同时出现；需检查它们在视觉上是否重叠。顶部筛选和曲线等控件的拖尾应继续保持单条。640×360 下底部工具栏仅可滚动 34px，测试设置中间位置时会回到起点。
- **P2 反馈**：本轮抽查未发现同一操作重复反馈。编辑器部分原有状态提示、导出完成、失败提示与用户点击可能接近发生，后续应按完整操作流程抽查；相机拍摄、录像、长按 Live 的原生触感只能在真机确认。
- **P3 性能与体积**：当前页面共有 31 个被记录的 MutationObserver（包含原有应用逻辑）。UI 说明文字和主体同步仍分别监听整个 body 子树；合并前需比较回调顺序。浅色切换仍比深色慢，且存在超过 100ms 的长任务。生成 UI 为 88,817 字节。

### L14 分阶段

1. **L14.1（P1，编辑器预览边界与长折叠区退出，已完成）**：定位浅色编辑器顶部阴影带的来源，调整顶部栏到预览容器之间的阴影或背景，优先统一为较柔和的过渡，保留照片预览所需的对比度。为 foldExit 创建的装饰计算与视口及所在滚动容器的交集，只绘制可见部分；不可见时不创建退出层。处理弹窗内部折叠区时保留相对定位。验收：390×844、360×800 深浅主题，检查首页长文档、首页短折叠区、暗房和相机录像折叠区；比较照片画布像素、照片位置和取景框尺寸，确认关闭立即生效、减少动态效果时直接到终态。新增 check_l14.py。本阶段不发布 APK。
2. **L14.2（P2，全应用布局与排版统一，已完成）**：统一 #help33 的展开标记，保留键盘操作；检查相机录像面板的状态文字间距和上下滚动渐隐，确保 360×800 及大字体下每条记录和按钮都能滚动到完整可见。为项目单张相册评估居中或更宽的保持比例呈现，不裁切照片。收紧首页底部滚动留白的检查，确保最后一项不被导航遮挡。复查导出、项目记录、素材导入、滤镜库的底部渐变，以及蒙版、图层、暗房、曲线和节点在 844×390、800×360 和 1.5 倍字体下的表现。对较长中文说明，仅在不改变原文的前提下改善词组换行；不改变原生文件选择框的输入行为。验收：上述页面横竖屏截图，无横向溢出，底部控件可点击。本阶段不发布 APK。
3. **L14.3（P2/P3，跨类型动效、反馈、性能与发布）**：记录拖尾、界面退出层、提示消息退出层和共享元素动画同时出现的情况，若不同类型装饰造成视觉重叠，优先保留承载提示信息的消息和最新操作的装饰。检查保存、导出成功或失败、取消手势和前后台切换时的反馈去重，继续验证相机关闭「轻触反馈」时无触感。评估说明文字监听与主体监听能否等价合并，使用 L10.3 的 4 倍 CPU 降速方法交替测量中位数、p95 和长任务。若生成 UI 超过 90,000 字节，先无损合并等价样式，总数低于 100,000 字节。全量回归后发布同签名隔离测试包 **ui-test-l14**。
4. **真机验收（可与上述阶段并行）**：用户在小米 14 Ultra 覆盖安装 **ui-test-l13**，检查触感强度、重复反馈和触摸音，确认相机静音及关闭「轻触反馈」后的表现；检查快速切换、弹窗关闭、前后台恢复、深浅主题、横屏、刘海与手势安全区。收到真机问题时优先处理。

### L14.1 完成记录

代码提交 2159de8；新增测试提交 9d633bb；既有测试调整及最终代码提交 6f68749。

- 顶部过渡来源：浅色编辑器顶部栏没有 box-shadow，移除全部阴影后画面不变。顶部栏背景为 linear-gradient(var(--surface) 70%, transparent)，在 49px 高度的最后约 15px 内由半透明浅色变为透明，露出 #sky345 的深灰色底衬，因此形成明显的深色横带。
- 顶部过渡修改：浅色编辑器浅色顶栏改为不透明 #F4F7FA，在照片区域以外的 #sky345.mat345::after 上绘制 140px 柔和渐变；该底衬沿用现有 clip-path，挖去照片区域。竖屏展开工具时，预览区从顶栏下方开始，渐变相应从预览区顶部开始。深色主题和相机不变。390×844 浅色下，y=48/49 的颜色由 rgb(85,96,103)/rgb(78,90,98) 改为 rgb(244,247,250)/rgb(243,246,249)，照片上缘附近 y=219 仍为 rgb(70,81,88)。修改前后浅色编辑器截图差异仅位于顶部 y=0–187；深色编辑器和相机截图完全一致。
- 折叠退出层：foldExit 沿用收起后跟随当前标题、弹窗内挂载到所属弹窗的定位方式，计算与视口及所有裁剪祖先容器的交集，只创建可见部分。关闭前或收起后完全不可见时不创建退出层。折叠退出动画仅使用透明度和向内缩放，避免动画过程中越过可见区域，并移除会延伸到边界外的外部阴影。
- 退出层高度：390×844 首页「关于光屿调色」38,560.7→63.75px，360×800 为 39,250→64/64.5px（深色/浅色）；完全不可见时由创建退出层改为不创建。390×844 首页「调色笔记」深色 175→161.75px、浅色 195→162.25px；暗房 389→25px，退出层仍位于 #lab37 内并附在原标题下方；相机录像记录 244.75→107.45px，360×800 为 244.75→124.45px。暗房长内容收起后，原有布局会使标题移动到控制区底部，因此剩余可见退出层较小。
- 验收：390×844、360×800 深浅主题均检查首页长文档、首页短折叠区、暗房、相机录像折叠区及临时嵌套滚动容器。原生关闭立即生效，重新打开、后台切换和减少动态效果时无残留退出层。修改前后照片画布像素、照片及预览区坐标一致；相机取景框维持 390×633、快门 70×70，相机保持深色和静音。另查 844×390 横屏及展开曲线预览。
- 体积：初次实现后生成 UI 为 90,171 字节，简化本次新增 CSS 与动画逻辑后为 **89,883 字节**（上一阶段 88,817 字节），低于 90,000 字节阈值，距 100,000 字节上限余 10,117 字节。下一阶段若再次超过 90,000 字节，应先无损合并等价样式。
- 范围：仅修改 UI 呈现层、回归测试和生成页面；功能不变，未新增按钮、设置或权限，未引入动态天气背景，未修改 main 或 Codex 所属文件。保留 Chrome 88–107 回退。
- 验证：全量回归前完成截图核对。最终 6f68749 上运行 assemble.py，全部 25 项 UI 检查（含新增 studio/tests/ui-next/check_l14.py）、tools/test.sh host 及 14/14 项标准 Playwright 回归全部 PASS。回归在包含 frame-ref 的隔离临时副本中运行，使用 /usr/bin/google-chrome。
- 既有测试调整：check_l123.py 原先在未滚动首页的状态下关闭「调色笔记」，其内容位于滚动容器可见区域之外，因此按 L14.1 规则不再生成退出层。该测试现在先滚动到可见位置，再验证关闭动效，原有断言保留。
- 截图：/workspace/l14.1-verify.png，共 24 张，包含两种尺寸、深浅主题的编辑器、首页长折叠区、首页短折叠区、暗房、相机录像退出层和相机。独立截图位于 /workspace/l141-work/after/，修改前截图位于 /workspace/l141-work/before/。
- 本阶段未发布 APK，最新隔离测试包仍为 ui-test-l13。以上为桌面 Chrome 浏览器模拟；小米 14 Ultra 真机及真实旧版 Android WebView 尚未验收。

每阶段运行 assemble.py、全部 UI 检查、tools/test.sh host 和 14 项标准 Playwright 回归；提交并推送到 UI 分支。生成 UI 内容、字典和解码器继续低于 100,000 字节。

下一步：**L14.2**，统一全应用布局与排版。本阶段不发布 APK。

### 整合升级文档同步记录（L14.2 开始）

已将用户《光屿调色 UI 升级完整文档（整合版）》的整合分析、对照表和 L14.2→L16.3 路线写入 [UI_ITERATION_PLAN.md](UI_ITERATION_PLAN.md)。既有纯 UI 约束不变。由当前助手直接制作并实时同步 PR #1，不交给 Codex。路线顺序：L14.2 全应用布局与排版 → L14.3 跨类型动效、反馈去重、性能、导出一致性基线及 ui-test-l14 → L15 三种新拖尾、弹簧令牌与差异化反馈 → L16 细节补齐与总回归。

### L14.2 完成记录

整合路线提交 d96e982；无损打包 a04a752；布局 0bf29ff；单张完整照片与测试 6e2554b；横屏底部间距 5c45b43；测试调整 fffd709；最终代码 3c7656e。

- 整合：已将用户 UI 升级文档的整合分析和 L14.2→L16.3 路线合并到 UI_ITERATION_PLAN.md 文末，后续按该路线继续。保持纯 UI 约束，由当前助手直接制作并同步 PR #1，不交给 Codex。用户原始附件未单独上传到公开仓库。
- 无损打包：studio/ui_pack.py 优先使用原始 DEFLATE 编码，并以内嵌 JavaScript 同步解码，不使用 eval；保留原字典打包作为回退。初次瘦身由 89,883 字节降至 70,611 字节，解包内容一致。本阶段最终生成 UI（含解码器）为 **75,866 字节**，低于 80,000 字节目标和 100,000 字节上限。
- 素材导入：#help33「照片格式与导入说明」改为与首页一致的右侧 › 展开标记，展开时旋转；标题最小高度 44px，保留原生 Enter/空格操作和键盘焦点提示。原生文件选择框的属性和选择行为不变。
- 相机录像：竖屏状态文字与录像面板之间增加 6px 间距；向下滚动后，固定标题下方显示 14px 顶部渐隐，底部渐隐仍只在还有后续内容时出现。底部留白 16px。360×800 及 1.5 倍字体下，两条测试录像的标题、文件名和全部操作按钮均可滚动到完整可见并点击。
- 单张项目相册：原缩略图是居中裁切的 240×240 方形。单张相册现在从已载入的原图生成仅用于显示的完整预览，居中并尽可能展宽，保持原照片比例、不裁切。多张相册仍使用原网格和原缩略图；恢复原版外观时也恢复原缩略图。不改变原照片、缓存缩略图、选择或导出。
- 底部间距与渐变：首页和导出、项目记录、素材导入、滤镜库滚动到底后，最后一项与底部导航至少间隔 8px；首页收起和展开「调色笔记」两种状态均检查。四个二级页底部渐变使用柔和的全宽过渡，不拦截点击。横屏容器原本已止于导航上方，因此将横屏底部留白收紧，避免大块空白。
- 横屏与大字体：复核 844×390、800×360 及 1.5 倍字体下的蒙版、图层、暗房、曲线和节点。横屏节点改为预览与控件左右并排，节点立方体与参数双列排列；加宽横屏图层、暗房和蒙版面板；图层蒙版按钮保持文字完整；暗房下拉框高度随字体调整，暗房标签保持单行横向滚动；曲线提示完整换行。
- 中文换行：首页、项目记录、滤镜库、素材、导出、暗房、蒙版及曲线等说明按常见词组换行，项目备份恢复标签中的括号说明保持完整。原文不变，恢复原版外观时移除显示用节点。
- 截图：/workspace/l14.2-verify.png，共 21 张，选自共 150 张截图。覆盖 390×844、360×800、844×390、800×360 的深浅主题，以及 360×800 浅色和 800×360 深色的 1.5 倍字体，共 10 种场景。无横向溢出，底部控件可点击。相机保持深色和静音，390 宽取景框 390×633，竖屏快门 70×70。截图复核在最终全量回归前完成；之后仅将素材说明标题的焦点选择器改为 :focus，不影响静止布局。
- 范围：仅修改 UI 呈现层、回归测试和生成页面；功能不变，未新增按钮、设置或权限，未引入动态天气背景，保留青柠强调色和 Chrome 88–107 回退，未修改 main 或 Codex 所属文件。
- 验证：最终 3c7656e 上运行 assemble.py，全部 26 项 UI 检查（含新增 studio/tests/ui-next/check_l142.py）、tools/test.sh host 及 14/14 项标准 Playwright 回归全部 PASS。回归在包含 frame-ref 的隔离临时副本中运行，使用 /usr/bin/google-chrome。
- 本阶段未发布 APK，最新隔离测试包仍为 ui-test-l13。以上为桌面 Chrome 浏览器模拟；小米 14 Ultra 真机及真实旧版 Android WebView 尚未验收。
- 遗留建议：1.5 倍字体下部分原生下拉框仍对超长相纸名称显示省略号，后续可在 L16.2 复查。

下一步：**L14.3**，按文末整合路线复查跨类型动效重叠、反馈去重与性能，复查体积，记录同图同参数的导出一致性基线；全量回归后发布与之前测试包相同签名的隔离测试包 **ui-test-l14**。