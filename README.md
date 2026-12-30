# 光屿调色 3.4.7 安卓工程

当前候选为 34700。请先读 Report-3.4.7.md 和 tests/346/README.md。工程继续使用原生 Java、GLES、WebView、ONNX Runtime 与现有脚本构建，保留原有目录和历代测试。README-history345.md 和历史报告仅供追溯。

## 构建

需要 JDK 21、Android SDK Platform 35 与 Build Tools 35.0.0、Python 3、bash、zip、unzip。设置 ANDROID_HOME。也可将 BUILD_TOOLS 指向工具目录，ANDROID_JAR 指向已安装的 android.jar 文件。原有 AAR、模型、暗房资源和 libraw.wasm 随源码提供。不要直接修改生成物 assets/index.html。运行以下命令。

```bash
bash build.sh
bash verify347.sh
```

输出为 build/LUT-Studio-3.4.7.apk。交付 APK 使用沿用的本地测试签名，归档不含任何签名私钥。提供 KEYSTORE 路径及环境变量 STORE_PASS 可以使用自己的签名。没有密钥时脚本自动创建本地测试密钥。自行创建的证书不能覆盖其他证书的已安装版本。先备份现有项目和应用内相机原片。

## 源码入口

- assemble.py 合并 camera344.js、session347.js、jpeg347.js、compose347.js、tools347.js、camera347.css。原始 50 套风格在 looks344.json。sensor346.js 读取 camera346.json 的内嵌参数。改动后重建。
- java/LightCamera.java 负责 Camera2、文件和生命周期。java/LightPreview.java 负责 OES 预览、仪表与诊断。java/MainActivity.java 管理前后台。
- design347 内为交接包的设计稿、指令、路径和索引。用户问题截屏、外部素材及 35 张私人照片未重新分发。测试截图均属主机夹具。
- tests/347 内为本轮原始测试记录，code-locations.csv 记录原 117 项检索位置，requirements.csv 为原需求表补充定位。该表的“当前实施状态”沿用交接时的原始字段，以本轮 Report-3.4.7.md 为准。

## 复核

主机测试依赖 Python Playwright、Pillow、NumPy、Node、Chromium、Mesa EGL/GLES 和 JDK。CHROME 指向本机 Chromium。下列路径使用自己的基线与输入文件。OLD_HTML 是 3.4.5 APK 的 assets/index.html。check75project.py 中两个旧版打印标签沿用最初夹具，实际由 OLD 和 APK 文件选择。regress347.sh 会重写测试日志，复核前保留一份归档。

```bash
export APK=build/LUT-Studio-3.4.7.apk
unzip -p "$BASE345_APK" assets/index.html > build/old.html
OLD_HTML=build/old.html bash regress347.sh
node research347/unit.js
python research347/strips.py
python research347/audit.py "$BASE345_APK" "$APK"
python check347flow.py 6528
python check347more.py
python check346full.py "$PHOTO_ZIP"
```

可用 python research347/brief.py "$BRIEF_DIR" 复核完整解压的交接包。device347.py --help 提供真机 HWUI 和 PSS 采样入口，不能代替实际相机帧与 GPU 呈现验证。设备矩阵和实拍记录模板在 tests/347 下。禁止把空表或离线录屏当作实测。
