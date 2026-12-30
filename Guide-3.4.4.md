# 光屿调色 3.4.4 · 安卓开发与实机验证

请先读 LUT-Studio-3.4.4-Verification.md。当前为待真机校准的整合包。旧版 Guide、测试截图及报告仅供追溯，不作为本版本验收结果。

## 构建

源码沿用原有脚本体系。Linux 下准备 JDK 17 或 21、Python 3、zip、Android SDK Platform 35 与 Build Tools 35，设置 ANDROID_HOME。源码内含 browser 的构建输入和原有模型。使用已有签名时请将 KEYSTORE 指向已有密钥文件，STORE_PASS 通过环境传入。密钥不随源码分发。沿用原脚本行为，不提供密钥时会在本地生成开发签名，不能用于覆盖原安装。

```bash
bash build.sh
bash verify344.sh
export APK=build/LUT-Studio-3.4.4.apk
node check344.js
python3 check344gl.py
python3 check344raw.py
python3 check344.py
```

check344gl 需要 Linux EGL、GLESv2 和支持 OES 的驱动。其余脚本使用 Node、Python、NumPy、Pillow、Playwright 和 CHROME 指向的 Chromium。run344.sh 为串行回归入口。旧工程回归的 OLD 指向原版 assets/index.html。模型测试需要本地 Java ONNX Runtime 测试 JAR 放在 build/testort.jar，PORTRAIT 指向自有授权的实拍样本，CROP 可指定左上右下像素。旧版 check68raw.py 另依赖 tifffile。测试文件、模拟桥和参考原型不随 APK 执行。

## 代码入口

| 路径 | 用途 |
|---|---|
| AndroidManifest.xml、java/MainActivity.java | 版本、相机可选、运行权限、生命周期、系统保存对话框、编辑器专用本地资源路径 |
| java/LightCamera.java | Camera2 枚举、会话、对焦、静态捕获、文件配对、失败恢复、私有存储 |
| java/LightPreview.java | 外部纹理取景、颜色查表、斑马纹、峰值和 96 × 72 测光 |
| toolbar75.js、camera344.js、camera344.css | 原工具栏入口、相机面板、相册、画幅、独立配方与回传 |
| appendix344.js、looks344.json、color344.js | 附录原型、50 组参数、生产候选计算。以参数数组和新版计算引擎装配 |
| assemble.py、assets/index.html | 前者拼装，后者为构建生成物，不单独手改 |
| nodes69.js、warp71.js | 沿用素材层、四角、原始归一化采样区、图层局部纹理与工程读回 |
| raw68.js、rawWorker68.js、assets/lab | 原 LibRaw 解码路径及光谱资源 |

## 上机流程

1. 先导出旧工程、重要照片和滤镜。在原应用上覆盖安装。若手机提示签名冲突，保留旧应用，停止卸载操作并先查证签名。卸载会丢失应用私有数据。
2. 从首页进入相机。拒绝权限后验证原编辑器仍可工作。允许权限后到镜头面板记录每个设备的能力与会话信息，逐个验证系统开放的单镜头、独立并发和逻辑物理流。分开记录支持、拒绝、超时和未测。候选出现或预览出现都不能判为双摄成功。
3. 固定机位拍分辨率标板、网格和有运动秒表的场景。每组合留存至少两路 JPEG、能获得的 DNG、构图成片和导出记录。观察两路遮挡独立性、转向、四角定位及 A/B 对调。检查中断是否保留单路、连拍是否跨组、切后台是否释放。预览和成片若有差异，应先核对流裁切、电子防抖和 EXIF 方向。
4. 逐镜头分开记录 RAW 与系统输出。中性灰、色卡、肤色、蓝绿材料在日光、钨丝灯、混合光及不同曝光下测试，保留独立留出组。使用一致的取景范围和色彩空间，校验浓度 0 与中性输出，测量剪切、色差、跨镜头偏移。禁止将同一色卡截图当作真实光源数据。
5. calibrate344.py 读取导出的元数据与原始 JPEG，核对字节数、图像尺寸、文件去重、可比较时钟和时间差。可另给带有已知 D65 参考值的色卡表，按旋转后的 sRGB 输出坐标测色。CSV 表头为 name,x,y,w,h,L,a,b。输出为每色块中位 RGB 换算的 Lab、ΔE76 和端点剪切率。它不拟合光谱，也不会自动覆盖手机校准参数。仅在确认色块和照明一致时解读误差。
6. device344.py 使用已授权 USB 的实体安卓设备，记录应用主进程 HWUI 与抽样 PSS。将层数设为 0 可测相机操作。另用 Perfetto 检查独立 Surface 的呈现帧、触控到显示、热状态与功耗，不能用 HWUI 直接推断取景帧率。快门到保存用 meta.json 的 elapsedMs 和 saveMs 字段对照。示例中的刷新率需换成实测值。

```bash
python3 calibrate344.py meta.json --a A.jpg --b B.jpg --srgb neutral.jpg --patches chart.csv
python3 device344.py --serial DEVICE --hz 60 --layers 0 --action dual --duration 30 --out dual.json
```

独立双图按两份素材加入。若需在同一画布修改 A/B，先选上下、左右或画中画，再点放入主画布。已打开照片时可选择追加独立画布。图层保存解码后的图像或 JPEG、四角和调色查表。DNG、深度文件和完整原始记录请另行导出。跨设备转移工程时同时备份用过的自定义 CUBE。
