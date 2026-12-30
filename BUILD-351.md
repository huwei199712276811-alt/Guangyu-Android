# 光屿调色 3.4.8-beta.4 / 34804 相机第一阶段测试工程

Android 包名 studio.lut.guangyu.beta。源树根目录构建，保留旧版文档作为历史，当前证据以同版本 Tests 包为准。原有浏览器、光谱、模型和 ARM64 库保留。未放行动态阶段和网页十项。

## 构建签名

使用 Linux、JDK（本轮版本见 tests/351/tools.log）、Android SDK Platform 35 与 Build Tools 35、Python 3、zip。此工程按既有 build.sh 编译。设置 ANDROID_HOME，或显式给出 BUILD_TOOLS 和 ANDROID_JAR。运行 bash build.sh。assemble.py 会重建 assets/index.html。输出在 build/Guangyu-3.4.8-beta.4.apk。

GUANGYU_KEY_DIR 指向持有人安全管理的签名目录，包含 guangyu.p12 和 guangyu.pass。源码及报告不包含私钥或口令。缺少签名材料时构建停在 build/aligned.apk 后并返回 42，不能当成可安装包。核对已交付包无需私钥，设置 APK 为其路径并执行 bash verify348.sh。证书 SHA-256 固定校验，禁止替换后宣称可升级。

## 复测

把本次 APK 放在 build/ 下，设置并导出 APK 与 CHROME（Chromium 可执行文件）。脚本使用 Node、Python、Playwright、Pillow、NumPy 及主机 EGL。bash check351.sh 验证几何、眼位、灰卡、会话和 Java 数学。bash regress348.sh 为 26 组历史主机测试，bash extra351.sh 运行片边链路。完整回归记录见 run351.sh。完整版本对照验证另需工程外历史输入 ../inputs/ 内 3.4.7 的实际源码包和 APK、build/ 下 Beta 3 正式签名包及原签名目录。audit351.py 还依赖 ../beta3-frozen、../upload 与 ../deliver 的归档。独立构建无需历史包。测试夹具与模拟器均不代表实拍；真机采证见 tests/351/小米14Ultra验收.md。
