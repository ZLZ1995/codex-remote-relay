# 阿里云中继客户端迁移包

适用于原来连接 codex-relay-upload.zeabur.app 的客户端。服务地址已迁移，Token 不变。

## Android 手机

在原 App 的连接配置中，将桥接地址改为 https://relay.zhongqinoa01.com，保留原 Relay Token，然后重新连接。无需为这次地址迁移更换 APK。不要将 Token 发给他人。

## PC Bridge

退出原 PC Bridge 后，在原来的启动环境中执行：

    start-aliyun-bridge.cmd "D:\实际安装目录\desktop-bridge-poc\server.js"

保留原启动脚本中 CODEX_REMOTE_RELAY_TOKEN 及其他配置，仅将最后启动 node server.js 的命令换为上面的命令。脚本会将旧官方 WebSocket 域名改为新域名；未配置地址时使用 wss://relay.zhongqinoa01.com/bridge；自定义中继地址保持不变。

脚本不包含 Token，不修改原代码、注册表、项目文件或持久配置，也不会自动启动未选择的程序。需要原 PC Bridge 和已安装的 Node.js。该包不包含 PC Bridge 或 Android App 本体。

手机和 PC 两端都更新连接地址后，再检查会话列表及桥接在线状态。只有服务健康检查成功，不代表 PC 已连接。
