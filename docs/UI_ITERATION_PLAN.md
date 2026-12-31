# 光屿调色 · UI 迭代计划（UI 轨）

本文档属于 **UI 控制面板与微交互轨**，与 Codex 正在推进的 **第一阶段 AV 轨**（`main` / `stage1/av367`）并行。后续代理应先读本文与 [`UI_PROGRESS.md`](UI_PROGRESS.md)，再改代码。

当前仓库基线：`main` @ `7d30544c3f64bdfea8e6b7f63087dc3c4e4e8714`。

## 1. 轨道边界

| 轨道 | 负责范围 | 禁止改动 |
|---|---|---|
| UI 轨（本计划） | `docs/UI_ITERATION_PLAN.md`、`docs/UI_PROGRESS.md`、`studio/ui-next.css`、`studio/ui-next.js`、`studio/assemble.py` 末尾注入、`studio/tests/ui-next/`、由 `assemble.py` 生成的 `studio/assets/index.html` | 相机采集、录像、录音、Live Photo、`#stage344` 外框尺寸、既有 JS-bridge 合同 |
| Codex Stage 1 AV 轨 | `PROGRESS.md`、`TASK.md`、`AGENTS.md`、`evidence/requirements.csv`、`studio/java/LightCamera.java`、`MovieSession352.java`、`MovieFile352.java`、`Live354.java` 及 AV 测试批次 | 不要把 UI 进度写进上述 Codex 文档 |

协作规则：

1. UI 轨使用独立分支，不直接在 `stage1/av367` 上改相机逻辑。
2. 若 Codex 必须改 `studio/assemble.py`，请保留文件末尾 `UI-NEXT` 注入，并继续把 `ui-next.css` / `ui-next.js` 放在 `glass345` 之后。
3. 禁止手改 `studio/assets/index.html`。前端改 `studio/` 源文件后运行 `python3 studio/assemble.py`。
4. 不要修改 `PROGRESS.md`、`TASK.md`、`AGENTS.md`、`evidence/requirements.csv`。
5. 不要更新 `evidence/baseline.sha256` 来“修复” `tools/check.py`；该快照属于 Codex 交接基线。UI 轨改源文件后，基线哈希不一致是预期现象，应在 `UI_PROGRESS.md` 如实记录。

## 2. 硬约束（零功能变化 / 零回归）

- 不新增产品功能，不删除或隐藏既有控件，不改按钮文案。`groupName348()` 等逻辑按按钮文本做正则匹配。
- 不改相机 / 编辑器 / 暗房 / 蒙版 / 导出参数逻辑，不改既有 JS-bridge 合同。
- 不引入动态天气背景系统。既有「环境与玻璃」（`#settings345`）设置项与默认值保持原样。
- 不碰 Stage 1 拍摄、多路录像、录音、Live Photo 缓冲（`LightCamera.java`、`MovieSession352.java`、`MovieFile352.java`、`Live354.java` 等）。
- 不改 `#stage344` 或相机外框尺寸。`place()` 会按预览边界重算，边界变化会重置 Live Photo 缓冲。
- 兼容「恢复原版外观」（`#settings345` 的 `base=off`，以及 `body.old75` 原工具栏）、`prefers-reduced-motion`、`Environment345.flags()`。
- 保留 `lab37.js` 的 GPL 许可声明。
- 不在会被既有 JS 按下标取子节点的容器里插入额外子节点，例如 `toolbar75.js` 的 `adjust76()` 使用 `.toolbar23 button` 下标，`#dock32` / `#rail75` 的按钮列表也被测试按下标核对。

## 3. 路线图

### L1 · Design Tokens + Guardrails + 编辑模式面板与微交互（当前）

目标：在不改功能的前提下，给编辑器加上克制的液态玻璃面板与可关闭的微交互。

- 源文件分层：`studio/ui-next.css`、`studio/ui-next.js`，由 `assemble.py` 作为最后一层注入。
- `#settings345` 底部增加可折叠「体验实验室」：总开关默认开；表面不透明度 90%–100%、模糊 0–12px、高光、圆角；胶囊过渡 / 按压与滑杆 / 分隔线中点 三类动效可独立关闭。
- 偏好写入独立 `localStorage` 键 `uiNext.prefs`，不写入工程、配方或 LUT。
- WCAG AA+ 对比度令牌、发丝边、统一圆角、`tabular-nums`、主触控目标 ≥48×48 CSS px（扩大热区，不推移布局边界）。
- 编辑器 `#dock32` 悬浮玻璃胶囊外观，保持 `--dock61` 布局高度。
- 编辑面板统一内嵌分组卡片：`main .right`、`#panel40`、`#lab37`、`#rail75`、`#looks35` / `#swatches35`、`#materials71`、`#panel43`、对话框。
- `#job32` 仅用 `transform` / `opacity` 做胶囊过渡；保留原文案与取消按钮，不编造进度百分比。
- `#divider` / `#split` 增加 50% 中点视觉提示，不自动吸附实际值。
- 120Hz 红线：滚动列表禁止逐卡 `backdrop-filter`；空闲编辑器最多 1–2 个固定容器、模糊 ≤12px；相机 / 录制 / 重任务 / `working` / `busy345` / `solid345` / 节能 / 降低动效时关闭实时模糊。

### L2 · 相机模式与相册呈现层（下一步）

在 L1 令牌与性能红线之上，只做呈现层：

- 相机模式面板、拍摄条、相册网格的玻璃与对比度对齐 L1 令牌。
- 不改 `place()`、`#stage344`、拍摄 / 录像 / Live Photo 缓冲。
- 不改 `groupName348()` 所匹配的按钮文案。
- 相册与胶片列表继续禁止逐卡实时模糊。
- 继续尊重「恢复原版外观」、`old75`、`prefers-reduced-motion`、`Environment345.flags()`。

### L3 · 原生分层反馈（再下一步）

- 原生分层 `FeedbackUI` 触觉反馈。
- 可选音效，默认可关。
- 空闲时陀螺仪边缘高光。
- 热 / 电量立即降级：提高不透明度、关闭模糊与持续动效。
- 仍保持零功能变化：反馈层不改拍摄参数或导出结果。

## 4. 设计令牌（L1）

深色面板：

- 表面 `#14202A` @ 90% 不透明度
- 主文 `#F5F7F8`
- 次文 `#C0CBD4`
- 选中胶囊底 `#BFFF62`，字 `#13240E`

浅色面板：

- 表面 `#F4F7FA` @ 90% 不透明度
- 主文 `#14232E`
- 次文 `#3B5062`
- 选中胶囊底 `#285B13`，字 `#FFFFFF`

共用：

- 发丝边 `0.5–1px`
- 固定顶部内高光，峰值 alpha ≤ 0.45
- 圆角：内嵌卡片 `14px`，外卡片 `20px`，胶囊 `28px` / pill
- 数字读数 `tabular-nums`
- 动效：弹簧阻尼 `0.84–0.90`（`linear()`，回退 `cubic-bezier(.2,.75,.25,1)`），淡入淡出 `220–280ms`（默认 `240ms`），按压缩放 `0.96–0.98` 且不超过 `1.00`，位移 ≤ `16px`

不透明令牌按 WCAG 相对亮度计算，主文 / 次文 / 选中胶囊均应达到 AA+（本轨按 ≥ 7:1 核对）。90% 表面叠在极端底色上时，至少保持 AA（≥ 4.5:1）。

## 5. 性能红线（120Hz）

- 滚动列表（LUT、胶片、图层、相册、片段）禁止逐卡 `backdrop-filter`。
- 空闲编辑器最多 1–2 个固定容器使用 ≤12px 模糊。L1 仅允许 `#dock32::before` 与打开的 `#settings345`。
- 只动画 `transform` 与 `opacity`。
- 禁止 32ms 连续循环或全树触摸轨迹。
- 新增 CSS+JS 合计 ≤ 100 KB。
- 照片、画布、LUT 缩略图像素、直方图不加玻璃滤镜或覆盖。

## 6. 文件所有权

UI 轨可改：

- `docs/UI_ITERATION_PLAN.md`
- `docs/UI_PROGRESS.md`
- `studio/ui-next.css`
- `studio/ui-next.js`
- `studio/assemble.py`（仅末尾注入）
- `studio/assets/index.html`（仅通过 assemble 生成）
- `studio/tests/ui-next/**`

UI 轨不可改：

- `PROGRESS.md`、`TASK.md`、`AGENTS.md`、`evidence/requirements.csv`
- Stage 1 相机 / 录像 / 录音 / Live Photo 源文件
- `#stage344` 布局尺寸
- 既有按钮文案与 JS-bridge 名称

## 7. 验证

```bash
python3 studio/assemble.py
python3 studio/tests/ui-next/check_l1.py
bash tools/test.sh host
```

`bash tools/test.sh ui` 需要已签名 APK。没有 APK 或 Playwright 时应在进度文档里记为 SKIP，不能写成通过。

真机观感、120Hz 掉帧与热降级由后续 L2/L3 与用户验收继续，不在 L1 宣称完成。
