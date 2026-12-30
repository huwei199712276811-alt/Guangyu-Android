# 光屿调色 V3.4.2 安卓候选版 · 整合与操作说明

2026-12-26　|　沿用 V3.4.1 工程　|　Android 9 及以上，arm64-v8a

## 在手机上使用

请先在旧应用导出 .lutproject，保留旧安装包和项目原件。新包沿用 studio.lut.testlab323，版本号 34200。安装器若报告签名冲突，请保留原应用和本地数据。相同版本的本机重打包可能使用另一把密钥。工程自动恢复仍使用原有机制，系统回收进程后，网页中未保存的第三方编辑内容可能丢失。

导入照片后，在底栏横滑找模式。再次点击同一模式可收起命令条。顶部眼睛按住看原图，画布上的对比分割线用于 A/B。基础中的适应、全屏只改视口。请选择图片层后进入变换，精确填写参数或拖动控制点，应用前可退出。旧操作入口在「基础 → 原工具栏」，再从「右上菜单 → 全部工具 → 切换新旧工具栏」恢复九模式。模型受随附许可约束，本包用于个人测试，商业分发前须另审模型许可。

## 九模式与现有命令

Android MainActivity 仍装载 assets/index.html。assemble.py 从源模块生成单页。toolbar75.js 中 commands75 收纳继承命令，menu75 负责分组，按钮编号 cat75_0 至 cat75_8 对应下表顺序。cmd75_i_j 为组内从 0 开始的第 j 个命令。完整顺序见源码 tests/342/bindings75.txt。活动状态来自当前图层、编辑面板、蒙版目标与抽屉。仅记录展开的菜单，不另建工程状态。

| 模式 | 主要操作 | 实际函数与数据 |
|---|---|---|
| M01 基础 | 移动、缩放、变换、裁切、拉正、透视、翻转、旋转、精确位置和宽高、通道、触边 | fold61、basic75、openWarp71、exact75、flipX75、flipY75、cw71、switch58、scope40。原片变换复用图片层，取消不提交 |
| M02 调色 | 光线、颜色、曲线、HSL、分级、节点、自动调色、独立层、重置 | tab75、adjust76、resetOne23、tone72、addGrade28。五项快捷按钮命中原参数，恢复本项限光线与颜色。沿用既有调色算法 |
| M03 LUT 胶片 | 精选与已存缩略图、导入及管理、强度、开关、冲印、暗房、CUBE 导出 | look76、render35、goLooks35、homeCube、openLab37、exportLayer28、mutate28。沿用原有导出范围，空间效果不能编码进单个颜色查找表 |
| M04 图层 | 浮动预览、蒙版槽、眼睛、透明度、混合、排序、命名、分组折叠、多选合并 | layers40、sync40、manage75、open32('layers')、merge72。分组为相邻同名层折叠。混合参数从管理入口调整 |
| M05 蒙版选区 | 笔刷、橡皮擦、硬度、强度、流量、黑白预览、反相、独立位移、剪贴、矩形、椭圆、套索、多边形、魔棒、增减交集、羽化和扩缩 | brush75、tool43、maskChange29、shape75、mode62、grow75、soft75。原图像素坐标，联动仅覆盖中心平移 |
| M06 智能识别 | 自动部位、点物体、人像、蒙版和手动修边 | runAI36 的 0、1、2 模式及 toMask 参数，沿用 people36、visibility49、LocalVision、原模型和缓存。未增加新仿色算法 |
| M07 网页节点 | 网页编辑、搜图、搜素材、站点模式、裁切、会话、暂存 | launch70(0/1/3)、modeMenu70、WebNode、NodeSession、LensFlow、LensBoard。Photopea 继续使用原编辑器通信页面 |
| M08 素材 | 本地导入、网页下载、多选、收藏、移除、批量分层、原位回贴 | launch70(2)、showTray71、store71、receive72。网页下载先在原生素材面板，发送后按选项进入暂存栏或独立建层 |
| M09 工程 | 项目照片、保存、备份、恢复、历史、RAW 导入、尺寸、导出 | albumOpen34、save、backup、projectImport、switchTab('records')、homePhoto、chooseSize34、quickExport。格式、质量与目标沿用原导出面板和 Android 保存流程 |

## AI Canvas 界面对照

使用《检查.zip》的源图节点与共享样式作视觉依据。没有引入桌面的 React 画布。对照范围为 SourceImageNode.tsx 约 2389、2424 行，以及 src/index.css 约 1568、2598–2620 行。

| 参考要素 | 安卓落点 |
|---|---|
| 已加载原图使用完整显示范围，界面装饰仅在外部 | 继续使用 stage、picture、原视口与通道渲染。点阵在主页和画布底层，实际不透明预览会遮住底纹。调色像素与导出不经过页面滤镜 |
| 圆角 22 px、细边、内高光、26 px 模糊和 135% 饱和度 | toolbar75.css 的工具条、首页卡片、浮层和对话框使用半透明蓝黑色，安卓网页宿主采用深色圆角实底和蓝青按钮 |
| 桌面 42 px 工具栏、12 px 图标、11 px 字号 | 手机主栏按 49/58 CSS 像素布局，模式图标 21、文本 12、命令最小高 44。安全区与横屏沿用 mobile61。网页窄窗和原有局部控件可能小于 44 dp，需手机检查 |
| 低饱和蓝青选中、统一线性图标 | 复用 btn32、ico32，样式替换限定 style 块。原图、笔刷颜色、溢出警告和模型输出保持原语义 |
| 浮动和性能 | 命令条 160 ms 淡入，低内存或低核数减少模糊与动画。系统减少动效设置关闭命令条动画 |

## Pinterest 使用路径

1. 网页节点 → 以图搜图 → Pinterest。确认裁切位置、长边和回贴方式。先登录，普通模式下点「导入图片」授权当前裁片。请只发送有权上传的照片。网页必须提供正常的 Lens 文件入口。若自动定位失败，请点击站内的搜索栏、相机和选择文件，必要时用手机选择器。
2. 需要反复改框时点「实时」并确认。裁切面板保留，拖动时取消旧任务。松手后等待 450 ms，或点「立即搜图」。点击「完成」停止后续自动发送。已交付的网络请求无法收回。普通「改裁切」只更新裁片，保留网页，不自动上传。
3. 看到网页请求文件、文件交付、网站接收证据、结果四个阶段。正常的视觉搜索导航可恢复观察。只收到文件回调不会显示成功。若登录、验证码、入口不唯一或网络失败，查看状态与诊断，完成验证后重试。浏览器不读取密码，不同步外部 Chrome 的私有会话。
4. 首次确认的新结果自动显示，后续按任务去重更新。短按「结果」重新打开，长按保留原网页取图。选中后点「加入素材」，每批最多 5 张。下载使用网页实际提供的候选地址，无法保证站点提供原始分辨率。网页素材库允许 64 张、总计 256 MiB，图片长边最多 4096。一次发送最多 12 张、合计 32 MiB。
5. 退出实时框后在「素材」勾选并发送。未勾选暂存时一张一层，勾选后进入暂存栏，按原位置方式建层可保持原区域。下载、发送与关闭网页独立。无定位记录的旧素材兼容当前框选。带位置记录的素材若不属于当前原片会被拒绝，损坏的位置记录会提示重新下载。重新从相册导入可能生成新素材身份。

## 搜图接口和边界

《检查.zip》SHA-256 为 894e6471fbfa0c4a9d49e655695d986635aaa5dec7a5b6f2922694b253aafaaf，共 999 条目。包内没有根 server.ts。以下只映射能定位的代码。

| 桌面调用 | 手机实现与范围 |
|---|---|
| InspirationSearchNode.tsx 393–414、1948–2013，cropImageToDataUrl、queueCropSearch | crop66.js 原片坐标，nodes69.js recrop73、encode76，2% Live 最小范围、450 ms 防抖、JPEG 0.90。优先 Worker + OffscreenCanvas，失败回退 toBlob |
| runSearch、runPinterestAwareRequest、runPinterestSessionSearch，约 1137–1247、1701–1924 | 安卓复用已登录 WebView 和网站正常入口。未接入缺后端的 /api/inspiration/search-crop、search-image、桌面扩展接口及多站点 NDJSON |
| MainForm.cs 约 996、2060–2182 的宿主任务与文件选择 | CutoutBridge.beginLive76、live76 校验尺寸并转交 WebNode。LensFlow.start、choose、supply、deliver 配合 WebChromeClient.onShowFileChooser 与 CropProvider 随机 URI。只有显式任务、匹配入口和普通单文件请求才尝试自动提供，其他情况需用户确认或拒绝 |
| 会话状态、错误及结果消息 | LensFlow 的 run、key、document、WebView 和 cropRev 约束回调。assets/lens74.js 的 seek、claim、arm、snapshot、resume、watch、advance、rows 观察可信事件、新视觉路由、预览与新增 Pin。上传白名单与观察白名单分开。无可靠证据时超时，结果相关性仍需人核对 |
| mergeInspirationResults、computeVirtualGridWindow | LensBoard.java 的 Android GridView 复用视图、双线程缩略图、4 MiB 内存缓存。按任务的 Pin ID 与 URL 去重，上限 80 条，首批约 32 秒超时，已出结果继续观察至约 88 秒。只收网页已加载的条目，不自动翻遍全站 |
| saveResultToCanvas、imageDestination.ts | 选中后保存图片及 .roi。搜索 ID、Pin、来源、时间、裁片版本、素材身份和区域与下载绑定。feature72.js、materials71.js 用对应位置批量创建多个可变换层。普通手动选文件仅回到网页核对，不能保证独立结果识别 |

系统 WebView 或站点可要求真实用户操作。当前没有实机证明 Pinterest 线上入口可自动完成全程。需要独立授权的网站仍沿用原有登录机制。未接入站点私有请求，未模拟登录或绕开验证。

## 渲染变化及可回退范围

保留 [Compositor](https://github.com/robbietilton/Compositor) 的 MIT 许可与项目内五份 Swift 参考文件，见 compositor/LICENSE 和 APK 内 assets/Compositor-MIT.txt。保留 LayerRenderer、TiledLayerRenderer、LiveMaskRenderer、BrushStroke 与 CanvasViewport 的既有适配思路。Android 继续用 WebGL2、Canvas 和 Worker，未引入 Metal。

- fast46.js 在纹理键中增加源位图或 LUT 版本，layer64.js 的合成前缀包含源身份。普通调色栈受支持时最多 24 层，非正常混合、特殊 LUT 和复杂效果仍有兼容路径。「基础 → 预览加速开关」可回到兼容预览。
- 局部蒙版刷新复用同步 RGBA 临时区，非普通叠加直接拷贝合成底图。蒙版本身独立，不将临时区放入历史。renderer75.js 在缓存清理时释放临时区，连续慢帧或快帧达到阈值才在 36 万至 180 万预览像素间换档。
- transform71.js 手势期间将变换区域采样控制在约 7 万或 14.5 万像素，四角和网格继续用真实坐标。结束时按当前变换面板分辨率重画，最终导出走原路径。desk40.js 批量更新浮动图层行并复用图片缩略图。拖动跨行才更新悬停标记。
- 目前仍有主线程 CPU 变换、部分蒙版栅格化、读回与导出。未实现任意嵌套分组、蒙版随图片旋转或非均匀缩放和完整透视联动，全流程异步化未完成。非连续合并与调整快照遵循原版语义，详见 Guide-3.4.1.md。
