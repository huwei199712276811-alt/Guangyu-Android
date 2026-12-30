AV362 是第一阶段音视频批次，应用版本 3.4.8-beta.6 (34806)。本目录位于完整安卓工程中。增量若单独下载，以 AV357-Source.zip 为起点覆盖解压，或以 AV360-Source.zip 覆盖。build/old.html 属于构建输入，不能清除。签名材料独立保存。测试 APK c668a32a9738b7d18233f6d6db6191ee0f005e46c7c6f369bbe01918989ba795。
上次正式输入见 tests/360/requirements 和 tests/354/input.log。360/ledger.csv 有原始分句及边界，不能用分句数当验收数。各批次的测试结果分开看，早期目录部分脚本本身会覆盖旧运行日志。
AV360 的 short-retry 完成 11 帧，音轨截断 21.4 秒，抓拍超时；AV361 是单独诊断分支，未合入。AV362 修复 PCM 满队列积压，保存时有积压按需暂停重复取景，保留抓拍请求，保存结束重新提交预览。独立编译与 FIFO 主机测试通过，是否解决联录、开头偏差、丢帧、长间隔和 JPEG 超时以本批实测为准。
复测入口 bash tests/362/prepare.sh、bash tests/362/spill/build.sh、bash tests/362/rebuild.sh、bash tests/354/full.sh、bash tests/362/regress.sh。测试设备仅用空白测试模拟器，bash tests/362/run.sh 会重装探针，使用独立工程副本保留历史。动态实况、并发镜头、帧率、独立相纸、网页实站、WebView 等仍未全部通过。第二、三阶段未进入。
