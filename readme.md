# HaiNa Storage: A Novel Decentralized Storage System (Web Engineering Version)

# 海纳存储：一种新型去中心化云存储系统（Web 工程版）

---

This repository is the actual use of the engineering version of Haina storage, only for learning and research use. The related technology has been authorized with Chinese copyright and patent protection.

本仓库为海纳存储可实际使用的工程版本，仅供学习与研究使用。相关技术已获中国版权和专利保护。

You can access the operation video on YouTube: [https://youtu.be/2b8JMqvZV60](https://youtu.be/2b8JMqvZV60)

## Introduction (简介)

Files are encrypted, split into blocks and linked into a circular chain **inside the browser** (WebAssembly), then spread across several storage nodes. No single node ever holds enough to read a file. The server side is a ``Django`` application; every node runs the same code.

文件在**浏览器本地**（WebAssembly）完成加密、分块并串成环形数据链，再分散存放到多个存储节点，任何单一节点都无法还原原始文件。服务端基于 ``Django``，每个节点运行同一份代码。

- **Encryption 加密**: SM4-CTR; every file gets a fresh random 256-bit secret from which its 128-bit SM4 key is derived, and the ciphertext has exactly the plaintext's length. 每个文件生成独立的 256 位随机密钥并派生 128 位 SM4 密钥，SM4-CTR 加密，密文与明文等长。
- **Integrity 完整性**: the SM3 of every file is kept in the user's encrypted meta and checked after download. 每个文件的 SM3 记录在加密的用户 Meta 中，下载后校验。
- **User meta 用户 Meta**: the folder tree and file index, encrypted with a mask derived from the password; its entry block is the SM3 of the username, so nodes only ever see hashes. 目录结构与文件索引，以密码派生的掩码加密；入口块为用户名的 SM3，节点只能看到哈希。

> **Not compatible with earlier versions.** The 2027 version changed the encryption format. Data stored by older versions cannot be read; register a new account.
>
> **与旧版本不兼容。** 2027 版本更换了加密格式，旧版本存储的数据无法读取，请重新注册账户。

## Features (功能)

- Upload, download, rename and delete files; folders; grid and list views. 文件上传、下载、重命名、删除，文件夹，图标/列表视图。
- Right-click menus for files, folders and empty space, with confirmation before deleting. 文件、文件夹与空白处右键菜单，删除前确认。
- Search as you type, with highlighted matches. 边输入边搜索，匹配高亮。
- Storage usage chart and a timestamped activity log. 容量分布图与带时间戳的运行日志。
- Settings center 设置中心:
  - **Account 用户管理**: account identity, change password (re-encrypts the user meta). 账户信息、修改密码（重新加密用户 Meta）。
  - **Storage 存储管理**: live status and latency of every node, local cache cleanup. 各节点在线状态与延迟、清理本地缓存。
  - **User Meta**: view, copy or export the decrypted meta as JSON (masks hidden by default). 查看、复制或导出解密后的 Meta（mask 默认隐藏）。
- English and Chinese (globe icon, English by default) and light / dark themes; both choices are remembered. 中英双语（地球图标切换，默认英文）与浅色/深色主题，选择会被记住。

## Quick start with Docker (使用 Docker 快速启动)

Requires Docker with Compose v2. 需要 Docker 及 Compose v2。

### One node (单节点)

```shell
cp .env.example .env        # optional, adjust ports and passwords 可选，修改端口与密码
docker compose up -d --build
```

Open http://localhost:8000/ and register an account. 打开 http://localhost:8000/ 注册账户。

### Three-node cluster (三节点集群)

The browser and the nodes reach every node by the same address, so use this machine's **LAN IP**, not `localhost`.

浏览器和节点之间使用同一地址互相访问，因此需使用本机**局域网 IP**，不能用 `localhost`。

```shell
# Linux / macOS / Git Bash
HNS_HOST_IP=192.168.1.10 docker compose -f docker-compose.cluster.yml -p hns-cluster up -d --build
```

```powershell
# Windows PowerShell
$env:HNS_HOST_IP="192.168.1.10"; docker compose -f docker-compose.cluster.yml -p hns-cluster up -d --build
```

The nodes are `<HNS_HOST_IP>:8001`, `:8002` and `:8003`, each with its own database on one MySQL server. Every node registers all three at startup. Open http://<HNS_HOST_IP>:8001/ (any node works).

三个节点为 `<HNS_HOST_IP>:8001`、`:8002`、`:8003`，共用一个 MySQL 服务、各自独立数据库，启动时自动登记全部节点。打开 http://<HNS_HOST_IP>:8001/（任一节点均可）。

### Stop and reset (停止与重置)

```shell
docker compose -f docker-compose.cluster.yml -p hns-cluster down      # stop, keep data 停止，保留数据
docker compose -f docker-compose.cluster.yml -p hns-cluster down -v   # stop and delete all data 停止并删除全部数据
```

If the LAN IP changes, run `down -v` and start again with the new IP: the old node addresses are stored in the databases and the blocks.

局域网 IP 变化后需先 `down -v` 再用新 IP 启动，旧节点地址记录在数据库和数据块中。

## Configuration (配置)

Settings come from environment variables (or `.env` with Docker); the defaults suit local testing only.

配置均来自环境变量（Docker 下可用 `.env`），默认值仅适合本地测试。

| Variable 变量 | Default 默认值 | Meaning 说明 |
|---|---|---|
| `HNS_SELF_NAME` | `192.168.31.158:8000` | This node's address as browsers and other nodes reach it 本节点对外地址 |
| `HNS_NODES` | – | All storage nodes, comma-separated `host:port`; registered at startup (Docker) 全部存储节点，逗号分隔 |
| `HNS_DB_NAME` / `HNS_DB_HOST` / `HNS_DB_PORT` | `hns` / `127.0.0.1` / `3306` | MySQL database 数据库 |
| `HNS_DB_USER` / `HNS_DB_PASSWORD` | `root` / `root` | MySQL credentials 数据库账户 |
| `DJANGO_SECRET_KEY` | development key | **Set a real secret outside testing** 正式使用务必修改 |
| `DJANGO_DEBUG` | `1` | `0` to turn debug off 设为 `0` 关闭调试 |
| `HNS_PORT` | `8000` | Host port of the single-node compose file 单节点映射端口 |
| `HNS_SM3_BACKEND` | – | `python` forces the pure-Python SM3 强制使用纯 Python SM3 |
| `HNS_SM3_LIB` | – | Path to a native SM3 library 原生 SM3 库路径 |

**SM3 on the server 服务端 SM3**: a native library is used when present (`strosys/native/libsm3.so`, `sm3.dll` or the bundled Windows `strosys/export_sm3.dll`); otherwise the pure-Python implementation runs. The native source is not part of this repository. Each node prints `SM3 backend: …` at startup.

服务端优先使用原生 SM3 库（`strosys/native/libsm3.so`、`sm3.dll` 或自带的 Windows `strosys/export_sm3.dll`），否则使用纯 Python 实现。原生库源码不包含在本仓库中。节点启动时会输出 `SM3 backend: …`。

## Running without Docker (不使用 Docker 运行)

Python 3.9 and MySQL are required. 需要 Python 3.9 与 MySQL。

```shell
pip install -r requirements.txt
# create the database, then set the HNS_* variables above 创建数据库并设置上述 HNS_* 环境变量
python manage.py migrate
python manage.py register_nodes 192.168.1.2:8000 192.168.1.3:8000   # every storage node 全部存储节点
python manage.py runserver 0.0.0.0:8000
```

`register_nodes` fills the `strosys_nodes` table; run it on every node with the same list. Node names must be reachable from browsers and from the other nodes.

`register_nodes` 写入 `strosys_nodes` 表，每个节点使用相同的节点列表执行。节点地址需同时能被浏览器和其他节点访问。

## Project layout (项目结构)

```text
HNS_DFS/                Django project settings, CSRF and CORS middleware 项目配置与中间件
strosys/                storage node app: block upload/download/lookup, node election 存储节点应用
  management/commands/  register_nodes
  sm3.py, sm3_py.py     SM3 loader and pure-Python fallback SM3 加载与纯 Python 实现
static/js/pre.js, .wasm SM3 / SM4-CTR / block chain in WebAssembly 浏览器端加密分块
static/js/main.js       login, registration, chain download and recovery 登录、注册、数据链下载与恢复
static/js/show_disk_inf.js  file manager 文件管理界面
static/js/hns_ui.js     context menus, settings center, toasts 右键菜单、设置中心
static/js/i18n.js       English / Chinese strings and theme switching 双语与主题
templates/pages/        login.html (single page app) 页面模板
docker/                 entrypoint and MySQL init for the cluster 启动脚本与集群数据库初始化
```

## Notes (注意事项)

- Changing the password deletes the old meta blocks before the new ones are uploaded. Do not refresh or close the page while it runs. 修改密码会先删除旧的 Meta 数据块再上传新的，过程中请勿刷新或关闭页面。
- A wrong password currently shows "Failed to fetch the data chain" rather than a password error: the client cannot tell the two apart. 密码错误时目前提示"数据链获取失败"，客户端无法区分密码错误与网络故障。
- The defaults (`DEBUG`, secret key, root database account) are for local testing only. 默认配置仅供本地测试。
