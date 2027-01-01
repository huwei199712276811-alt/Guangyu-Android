# 光屿调色 · UI 迭代计划（UI 轨）

本文档属于 **UI 呈现与微交互轨**，与 Codex 正在推进的 **第一阶段 AV 轨**（`main` / `stage1/av367`）并行。后续代理应先读本文与 [`UI_PROGRESS.md`](UI_PROGRESS.md)，再改代码。

当前仓库基线：`main` @ `7d30544c3f64bdfea8e6b7f63087dc3c4e4e8714`。

## 1. 轨道边界

| 轨道 | 负责范围 | 禁止改动 |
|---|---|---|
| UI 轨（本计划） | `docs/UI_ITERATION_PLAN.md`、`docs/UI_PROGRESS.md`、`studio/ui-next.css`、`studio/ui-next.js`、`studio/assemble.py` 末尾注入、`studio/tests/ui-next/`、由 `assemble.py` 生成的 `studio/assets/index.html` | 相机采集、录像、录音、Live Photo、`#stage344` 外框尺寸、既有 JS-bridge 合同、任何新增设置/控件 |
| Codex Stage 1 AV 轨 | `PROGRESS.md`、`TASK.md`、`AGENTS.md`、`evidence/requirements.csv`、`studio/java/LightCamera.java`、`MovieSession352.java`、`MovieFile352.java`、`Live354.java` 及 AV 测试批次 | 不要把 UI 进度写进上述 Codex 文档 |

协作规则：

1. UI 轨使用独立分支，不直接在 `stage1/av367` 上改相机逻辑。
2. 若 Codex 必须改 `studio/assemble.py`，请保留文件末尾 `UI-NEXT` 注入，并继续把 `ui-next.css` / `ui-next.js` 放在 `glass345` 之后。
3. 禁止手改 `studio/assets/index.html`。前端改 `studio/` 源文件后运行 `python3 studio/assemble.py`。
4. 不要修改 `PROGRESS.md`、`TASK.md`、`AGENTS.md`、`evidence/requirements.csv`。
5. 不要更新 `evidence/baseline.sha256` 来“修复” `tools/check.py`。UI 轨改源文件后，基线哈希不一致是预期现象。

## 2. 硬约束（零功能变化 / 零新增控件）

- 只做呈现与动效。不新增按钮、设置、开关、滑杆或实验室面板。
- 不删除或隐藏既有控件，不改按钮文案。`groupName348()` 等逻辑按按钮文本做正则匹配。
- 不改相机 / 编辑器 / 暗房 / 蒙版 / 导出参数逻辑，不改既有 JS-bridge 合同。
- 不引入动态天气背景系统。既有「环境与玻璃」（`#settings345`）设置项与默认值保持原样。
- 不碰 Stage 1 拍摄、多路录像、录音、Live Photo 缓冲。
- 不改 `#stage344` 或相机外框尺寸。`place()` 会按预览边界重算。
- 自动降级只走既有机制：「恢复原版外观」（`base=off` / `body.old75`）、`prefers-reduced-motion`、`Environment345.flags()`、`solid345`、`still345`、`busy345`、`working`。
- 保留 `lab37.js` 的 GPL 许可声明。
- 不在会被既有 JS 按下标取子节点的容器里插入额外子节点，例如 `toolbar75.js` 的 `adjust76()`、`#dock32` / `#rail75` / `#categories347`。滑动胶囊只用伪元素和 CSS 变量。
- 不改变快门长按、相册 480ms Live 长按、点按导出缩略图、`track351()` 坐标与时序。

## 3. 路线图

### L1 · 全应用纯动效呈现层（当前）

覆盖首页、编辑、光谱暗房、图层、蒙版、素材、片边、弹窗/抽屉、相机、相册与录像记录。无新增设置 UI。

- 源文件：`studio/ui-next.css`、`studio/ui-next.js`，由 `assemble.py` 最后注入。
- 仅当既有 `html.g345` 生效时启用；「恢复原版外观」去掉 `g345` 后自动退出。
- 首页：按压 `scale 0.96–0.98`、入场淡入位移 `≤16px`、轻触高光。
- 编辑 / 暗房 / 图层 / 蒙版 / 素材 / 片边 / 弹窗：`#dock32`、`#tabs37`、`#editTabs` 滑动胶囊指示；`#rail75`、`#panel40`、`#lab37`、`#panel43`、`main .right`、对话框展开过渡；`#job32` / `#toast` / `#status` 胶囊过渡；`#hint345` 与滑杆端点；LUT 卡片与对话框共享元素过渡；`#divider` / `#split` 50% 中点提示。
- 相机 / 相册 / 录像：`#categories347` 滑动胶囊（重复 `render()` 不重播）；`#dial350`、`pickerMenu348()`、`#more348`；`#info344` / `#note344`；`#focus344` 外环；`#split348` 中点提示；`#list344` 与 `showClips352()` 卡片按压/开合。
- 120Hz 红线见第 5 节。

### L2 · 共享元素与相机/相册呈现加深（当前）

在 L1 之上继续只做呈现与动效，不新增控件：

- 共享元素：相册 `#list344` → `review()`、LUT `#swatches35`、编辑对话框、首页进入编辑/相机。使用已加载缩略图做 GPU `transform`/`opacity` 过渡；找不到来源卡片时回退 240ms 淡入。不延迟数据或图片加载。不改变点按导出与 480ms Live 长按。
- 相机观察层：`studio/camera-ui-next.js` 由 `assemble.py` 在 `ui-next.js` 之后注入。只读观察，不改 `place()`、`#stage344`、`shutterButton350()`、`holdTimeout350()`、`track351()`。
- `#dial350` 自焦段条上方淡入，活动项高光环；`pickerMenu348()` / `#more348` 错落入场；`#focus344` 外环；`#categories347` 仅在用户切换时滑动；`#split348` 与滑杆 50% 中点提示；`#tray344 .group348` 内嵌卡片；相册与 `showClips352()` 按压/展开。
- 列表仍禁止逐卡模糊。

### L3 · 原生分层反馈（当前）

- 新增 `studio/java/FeedbackUI.java`，在 `MainActivity` 注册为 `FeedbackUI`。只接受 `tap` / `tick` / `confirm` / `warn`，经 UI 线程 `performHapticFeedback`，不新增 `VIBRATE` 权限。
- `Environment345.flags()` 名称、签名和 bit `1/2/4/8` 保持不变。新增只读 `snapshotUI()`，并通过 `window.uiNextEnv` 推送热状态、省电、内存压力。
- 前端在热状态 ≥ MODERATE、省电、内存压力或降低动效时立即关闭装饰动效；恢复后约 3 秒滞回再开，避免闪烁。
- 相机模式不与既有 `tick350()` / `pulse350()` 叠加重触觉。
- 可选音效（已落地）：`FeedbackUI.click()` 调用 `View.playSoundEffect(SoundEffectConstants.CLICK)`，跟随系统“触摸提示音”、静音与勿扰，不申请也不压低音频焦点，零新增权限。页面只在非相机的首页/编辑按钮点按、且非录像、非 `solid345`/`still345`/`busy345`/`working`、非降级时调用；原生再次检查 `cam344`、`recordTime352` 与上述降级类。相机快门声与 Stage 1 音频链路不变。
- 空闲编辑态陀螺仪边缘高光（已落地）：`Environment345.setTiltWanted(boolean)` 由页面在前台、空闲编辑标签（edit/export/filters/assets）、非相机、非降级、非降低动效时请求；原生使用独立 `TYPE_ROTATION_VECTOR` 监听（55ms 采样，回调再按 55ms 节流，约 ≤18Hz），1.5° 死区，归一化 `(x,y)` 经 `window.uiNextTilt(x,y)` 推送。`onPause()` 的 `stop()`、温控 ≥ MODERATE、省电、低内存、动画关闭时注销。只移动 `<html>` 下的一个装饰层 `.uiNextRim`（`transform`），不复用 `LightCamera` 的重力/加速度水平仪监听。二者均无新增权限或设置面板，真机效果待验收。

### L4 · 旗舰手感与 120Hz 零回流（L4.1 / L4.2 / L4.3 已全部落地）

- L4.1（已落地，`63e28de`）：修复照片中央常驻虚线、`#focus344` 透明对焦环、`button:active` 覆盖 `background-image`、警告触感永久锁 4 处缺陷；观察器/滚动按 rAF 合并；`#dock32` 矩形缓存使 `uiNextTilt` 零布局读取；移除 `body *` 通配（计算样式与基线 0 差异）；`pulse()` 改 WAAPI。
- L4.2（已落地，`63e28de`）：纯 transform 果冻胶囊、90ms 短按保底、±8px 方向感切换、滑杆零点/中点光圈与 `#hint345` 速度倾斜、拖动跨 50% 时 200ms 光柱（不吸附）。
- L4.3（已落地，`5d0e089`）：双向等比共享元素转场（`fly()` 改用等比缩放 + `clip-path` 裁切防压扁，支持 `review → album` 反向缩回并安全回退淡出，支持 LUT `<canvas>` 卡片快照轻过渡）、`#fire344` 内部装饰按压微缩/释放环脉冲与录像圆 ↔ 圆角方平滑变形（不改外框、命中区与长按逻辑）、首页 `#hero32/#import32/#shortcuts32` 0/35/70ms 错落入场，以及不阻塞原生 `dialog.close()`/`cancel` 的 180ms 弹窗收缩淡出；随后产出独立包名隔离测试 APK 供真机验收。
- L4 全程继续遵守零功能变更、零新增控件、零新增权限、无天气背景；UI-next 三文件合计 ≤ 45 KB（当前 44,189 字节）。

## 4. 设计令牌

深色：表面 `#14202A` @ 90%，主文 `#F5F7F8`，次文 `#C0CBD4`，选中胶囊 `#BFFF62` / `#13240E`。

浅色：表面 `#F4F7FA` @ 90%，主文 `#14232E`，次文 `#3B5062`，选中胶囊 `#285B13` / `#FFFFFF`。

共用：发丝边 `0.5–1px`，内高光峰值 alpha ≤ 0.45，圆角 `14/20/28px`，`tabular-nums`。动效：弹簧阻尼 `0.84–0.90`（`linear()`，回退 `cubic-bezier(.2,.75,.25,1)`），淡入 `220–280ms`（默认 `240ms`），按压 `0.96–0.98` 且不超过 `1.00`，位移 ≤ `16px`。

## 5. 性能红线（120Hz）

- 滚动列表禁止逐卡 `backdrop-filter`。
- 空闲时最多 1–2 个固定容器、模糊 ≤12px。相机预览、录像、Live Photo、重任务、`working`、`busy345`、`solid345`、节能/低内存时关闭实时模糊。
- 只动画 `transform` 与 `opacity`。
- 禁止 32ms 连续循环或全树触摸轨迹。
- `ui-next.css` + `ui-next.js` + `camera-ui-next.js` ≤ 100 KB。
- 照片、画布、LUT 缩略图像素、直方图不加玻璃滤镜。

## 6. 文件所有权

UI 轨可改：`docs/UI_ITERATION_PLAN.md`、`docs/UI_PROGRESS.md`、`studio/ui-next.css`、`studio/ui-next.js`、`studio/camera-ui-next.js`、`studio/assemble.py`（仅末尾注入）、`studio/assets/index.html`（仅 assemble 生成）、`studio/tests/ui-next/**`、`studio/java/FeedbackUI.java`、`studio/java/Environment345.java`（仅新增 snapshot/push，不改 `flags()`）、`studio/java/MainActivity.java`（仅注册与生命周期）。

UI 轨不可改：Codex 进度文档、Stage 1 AV 源文件、`#stage344` 尺寸、既有按钮文案与 JS-bridge 名称、`#settings345` 既有设置。

## 7. 验证

```bash
python3 studio/assemble.py
python3 studio/tests/ui-next/check_l1.py
python3 studio/tests/ui-next/check_l2.py
python3 studio/tests/ui-next/check_l3.py
python3 studio/tests/ui-next/check_l4.py
bash tools/test.sh host
```

`bash tools/test.sh ui` 需要已签名 APK。没有 APK 时应记为 SKIP。真机 120Hz 与热降级不在本轮宣称通过。

## L6 · 全界面统一、深浅主题一致性与实时触感精修（基于 L5.3b 实测审计 + 苹果规范 + Pinterest 参考）

- **预算**：L6.3 收官将分阶段合并包上限由 80 KiB 适度调整为 **88 KiB**（`90,112` 字节；当前 `87,402` 字节），仍严格低于总计划上限 100 KB。
- **L6.1（本轮已落地）**：
  1. 修复 `#edit .param:has(.param-eye26)` 眼标换行错位（HSL/调色行高由 61px 收回 40px 单行对齐）；
  2. 纠正 `body.light76`（低功耗暗色模式）误套浅色 Token 的 Bug，并通过 `html.uiNext-milk`（同步自 `#dock32.milk345`）统一浅色主题下的编辑抽屉 `main .right`、`#floater32`、`#tray40`、暗房 `#lab37`、框选/素材 `#node69`、设置弹窗及曲线/HSL 控件对比度；
  3. 修复弹窗退出叠层透明底与入场中途坐标缓存偏差（入场后 260ms 复刷新 + 透明底回退计算色）；
  4. 修复 `camera-ui-next.js`：`#focus344` 监听 `data-state`/`style` 并重播外环脉冲、`#fire344` 长按/停录抬手防重复脉冲、相册 `review → album` 优先按 `img.src` 精准匹配来源卡；
  5. 修复原生 `Environment345.java`（回前台按 `MemoryInfo` 复核清零过期 `TRIM_MEMORY_UI_HIDDEN`、陀螺仪静止变化 `<0.005` 跳过桥接推送）与升级 `FeedbackUI.java`（新增 `detent` 磁吸档位触感 + `hasWindowFocus()` 焦点守卫）；前端 `#edit` 全滑杆接入零点/中点磁吸视觉与触感反馈。
- **L6.2（本轮已落地）**：LUT 胶片条（`#strip32`，参考 Pin 6 2px 选中框与自动滚入，保留点击与 480ms 实况长按）、图层面板（`#layerList28`/`#list40`/`#rows75` L2 表面统一 + 松手/上移下移后可见区 ≤12 项 180ms FLIP 重排，拖拽命中不变）、蒙版涂抹工具芯片（`#panel43`/`#tools43` 12px 芯片 + 1.7px 描边）、裁切弹窗输入框（`dialog.values75` 12px 圆角 + `tabular-nums`）、素材（`#tray71`/`#strip71`，清理不存在的 `#materials71` 及 `#warpDlg71` 拼写）与片边（`.mount349`/`.frameDialog349`）深浅主题统一。
- **L6.3（本轮已落地 · 里程碑收官 + 覆盖安装 APK）**：暗房 `#tabs37` 可打断滑动胶囊与仅动画 `#options37`、相机模式拨盘/缩放刻度韵律（参考 Pin 3，严守 `#stage344` 390×633 与快门 70×70）、Toast 160ms 无交互副本淡出、全量回归与同签名可覆盖安装 `ui-test-l6` APK 发布。

## L7 · 全应用真实浅色主题可读性、次级界面统一与旧 WebView 兼容（基于 a960453 实测）

设计延续苹果式分组层级与 Pinterest 参考：深色沉浸照片预览（Pin 1、5）、清晰的分段控件、单行刻度参数（Pin 2、3、4）及统一胶片卡（Pin 6）。4/8/12/16px 间距，28/20/14/12px 圆角，17/15/13/11px 字号，1.7px 图标。保持功能、像素、相机尺寸不变。

**预算**：起点 87,402 字节；继续保持分阶段 **88 KiB**（90,112 字节）和总量 100 KB，优先合并重复 CSS/JS，不提高上限。

### 审计结论

使用 Playwright 390×844、360×800，通过系统配色与应用自身 theme345() 切换真实深浅主题。此前检查主要只给 #dock32 添加 milk345；本轮真实主题截图暴露了更广泛的问题。

1. **P0：真实浅色主题大面积文字隐身**。UI-next 将面板改为浅色，但宿主 body 仍使用深色主题变量（--ink:#e8edf1 等），只有少数 .milk345 元素获得浅色变量。首页草稿、调色笔记、滤镜库、项目记录、导出页、相册、工作台菜单、蒙版/笔刷/纠错弹窗及编辑器悬浮控件出现白字浅底，部分对比度约 1.0–1.4:1。相机始终是深色取景界面，却继承了浅色主题的深色文字。
2. **P0：深色与浅色下项目相册 #album34 #choose35 导出按钮近乎不可见**（约 1.01:1），底部 #append35 也对比度不足；来源是 glass37.css 将相册文字统一设为 #e8eff6。
3. **P1：HSL 参数标签截断**。带眼睛图标的参数行标签列只有 58px，「色相 °」「饱和度」等内容溢出；图层原始照片说明为 3.18:1。
4. **P1：次级界面排版不统一**。首页、素材、变换、设置、网页节点弹窗仍混用 9–24px 多种字号；部分浅色页面的输入框和空状态仍为黑色块。
5. **P1：交互反馈**。编辑器滑杆回到零点时，通用刻度 tick 与 detent 可能在同一次输入中同时触发；相机 haptic() 未检查恢复原版、页面隐藏或降级状态，相机变焦还可能与宿主 pulse350() 重复。#rail75/#panel40 的 hidden/class 变化会重播 shareOpen，并叠加 CSS 入场动画。
6. **P1：120Hz 性能**。相机 MutationObserver 监听整个 body 的 style，编辑期间也会调度。快门脉冲 @keyframes uiNextShutterPulse 直接动画 inset，会触发布局。
7. **P1：Android minSdk 28 的 WebView 独立于系统更新，应用未声明最低 Chromium 版本**。:is()（Chrome 88）、inset 与 padding-inline（87）、aspect-ratio（88）、:has() 与 checkVisibility()（105）、独立 scale（104）、dvh（108）均可能在较旧 WebView 失效。fitCurve() 在没有 checkVisibility() 时直接返回，曲线不会自适应；:has() 失效会使 HSL 眼标行恢复换行。:is() 使用量很大，Chrome 88 以前整个 UI-next 都不可靠。弹簧 linear() 已有 @supports 回退；可选链需 Chrome 80。另发现 :is(#dock32::before,...) 不能匹配伪元素，底栏背景的对应禁用模糊规则实际无效。

### 分阶段

- **L7.1（已完成）**：合并重复代码释放空间；传播浅色主题变量并统一首页、滤镜、记录、导出、编辑器、菜单、相册和弹窗的文字/表单对比度；相机保持深色可读；修复两种主题下相册按钮、HSL 标签截断及无效伪元素选择器；为曲线可见性检测补旧 WebView 回退。新增 check_l7.py。
- **L7.2（已完成）**：先合并重复 CSS/JS，保持 88 KiB；统一次级界面（工作台菜单、滤镜库、项目记录、导出、蒙版/纠错/人物抠图/网页节点/素材/变换弹窗、暗房、相机片边、拍摄记录与录像片段）的标题、表单、卡片、图标和折叠项；修正面板底部与悬浮工具条的遮挡；相机专业、片边和录像面板底部紧贴 #categories347，滚动内容在该处截断，补齐内部底部留白；保持 #stage344 与快门尺寸，保留图片画布内容。
- **L7.3（已完成）**：先合并重复代码，随后将分阶段预算调整为 92 KiB（低于 100 KB 总上限）；补齐 Chrome 88–107 布局回退，并以属性标记替代全部 :has()；合并重复触感和音效，约束相机 UI-next 触感；统一面板入场并移除无关观察，快门脉冲改为纯 transform/opacity。已发布同签名覆盖安装测试 APK ui-test-l7。

### L7.1 复查补充

390×844 真实浅色主题首轮检测的低对比度文字由 273 项降至初版修复后的 20 项，随后继续修复了菜单标题、相册标题、导出格式、网页节点、首页胶片说明、图层说明和暗房叠字。最终截图中 LUT 胶片使用白色文字，自动检测因未计算图片与渐变背景而误报。当前三文件共 89,930 字节，距 88 KiB 仅余 182 字节；后续阶段必须先释放空间。
## L8 · 编辑参数面板可用高度、相机录像状态与全应用交互统一（基于 7a5e5f1 实测）

基线 `7a5e5f1`。L7 已完成，最近发布 APK 为 `ui-test-l7`。设计继续统一为苹果式层级、4/8px 栅格、深浅主题表面与 1.7px 图标，参考 `/workspace/pin-refs/` 中照片优先、参数单基线及细刻度的排列。

### L8 审计结论

- 390×844 / 360×800、深浅主题：首页、滤镜库、记录、导出、图层、蒙版、裁切、素材、相册和多个弹窗整体可读，未测得全页横向溢出。HSL 和 LUT 的部分对比度数值是缩略图或纯色色块上的辅助文字误判。
- **P0 参数面板过矮**：390×844 下混色器、分级、节点、调色层及全部参数模式的抽屉仅 270px；曲线抽屉 346px。混色器第三条“明度”被底栏截断，200px 色轮只能看到约上半部分。上方照片预览有可利用的留白。
- **P0 曲线被压扁**：原版曲线为 370×208，L7 为 362×160（390 宽），360 宽下更扁；画布底部只离底栏约 6px。输入、输出和删除点完全位于首屏之外。
- **P0 底部留白**：360×800 下 LUT 底部按钮和蒙版底部被底栏截断。`#rail75` 展开时虽能滚到底部露出全部内容，但初始会直接盖住曲线下半部；滚动到底部的 padding 不能解决首屏遮挡。
- **P1 相机与片段**：录像初始化、录制中、保存中，`#movieRoute352` 在 390 和 360 宽下折行，状态之间预览高度变化。360 宽录像结束后的一张截图中，分类栏“录像”与相邻“镜头 · 多摄”视觉重叠，需在 L8.2 复现。拍照模式相机保持深色。
- **P1 片段**：录像片段中每个轨道的“导出”换到单独一行，片段列表占用空间大。相机“风格”面板的子标签末项被截断。
- **P2 动效与反馈**：快速切换后面板胶囊对齐，拖尾自动清除；省电降级后附加触感和音效停止。切换时同时出现大量边框、颜色过渡；部分操作记录到连续两次音效，需结合真实点击复核。变换弹窗的一条说明文字换行较窄。
- 其余首页、暗房光谱处理、裁切、相册、蒙版弹窗和浅色设置在本轮未发现需要优先重做的问题。真机触感与声音仍待小米 14 Ultra 验收。

### L8 分阶段

1. **L8.1（最高优先级，已完成）**：先合并重复 CSS/JS。统一竖屏展开参数面板高度，恢复曲线接近 16:9 的显示比例；紧凑重复的参数头部；补足 LUT 与蒙版高度；悬浮 `#rail75` 展开时增加可用空间并保留底部安全间距。保留紧凑光线/颜色、收起、横屏和原版界面。新增 `check_l8.py`。
2. **L8.2（已完成）**：统一相机录像初始化、录制、保存和停止后的状态排版，减少状态栏跳动；复查 360 宽分类栏切换后的选中态；把录像片段的播放/导出操作整理为稳定的双列，风格面板子标签保持单行；不改 `#stage344` 的 390×633、70×70 快门及录像逻辑。
3. **L8.3**：统一首页、暗房、图层/蒙版弹窗和相册的剩余细节，修正变换弹窗窄列说明；减少无必要的全边框过渡，复核音效、触感、拖尾与按下反馈，保留降级清理。全量回归后发布同签名可覆盖安装的 `ui-test-l8` 隔离测试 APK。

体积预算：先合并再新增，L8.1 尽量保持当前 92 KiB（94,208 字节）；各阶段均不得超过 100,000 字节。若后续确需提高阶段上限，先记录压缩结果和理由。

### L8.1 完成记录与后续建议

- 竖屏展开参数面板统一为 48vh/48dvh；曲线恢复 16:9；LUT 280px、蒙版 312px；展开悬浮工具条时编辑抽屉再增加 56px，工具条改为不透明的深浅主题表面。紧凑模式、收起、横屏和原版保留。
- 取舍：展开面板后照片预览区相应变小，横幅照片顶部会被原有顶部叠加按钮覆盖一部分。后续 L8.3 可评估调整预览区顶部的“溢色 / 通道 / 图层”叠加控件位置，或让展开态预览自动避开这些控件；不得改变图像坐标和导出像素。
- 当前 93,815 字节，92 KiB 阶段上限内仅余 393 字节。L8.2 开始前继续合并重复代码；若仍不足，再记录理由并在 100,000 字节总上限内调整阶段预算。

### L8.2 完成记录与后续建议

- 先合并快门重复规则、折叠箭头重复声明、相同缓动值和重复的面板动画/曲线光点定位代码，体积从 93,815 降至 93,671 字节（-144）。合并后 92 KiB 仅余 537 字节，无法容纳录像状态、分类栏、片段双列和风格子标签；L8.2 阶段上限调整为 95 KiB（97,280 字节）。当前 96,954 字节，距离 100,000 字节总上限还有 3,046 字节留给 L8.3。
- 取舍：录像详情 #movieRoute352 单行显示，超出宽度以省略号截断；完整文本仍保留在页面和标题提示中，录制中原有状态栏不可交互。L8.3 可评估多摄录制时更完整的详情呈现方式，同时保持预览高度稳定。
- 360 宽录像面板滚动后，吸顶标题下方偶尔露出前一段内容的细边线。L8.3 统一剩余界面时可检查该吸顶区域；L8.1 记录的预览顶部叠加控件问题仍保留为 L8.3 建议。
