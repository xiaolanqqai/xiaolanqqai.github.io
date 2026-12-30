# xiaolanqqai.github.io

> 个人导航站与工具集合：快速搜索 + 分类导航 + 六个可视化管理页面，纯静态站点，托管于 GitHub Pages。

- 在线访问：<https://xiaolanqqai.cloud-ip.cc>
- 当前版本：**BETA 5.2**（2026-12-30）· Bootstrap 6.0.0-alpha.2 · 网站数据 2026.10.15
- 完整更新记录：见 [`data/version-history.json`](data/version-history.json) 或站点「版本管理」页面

## 功能特性

- **智能搜索**：首页搜索框支持百度联想词（防抖 + 序号守卫，键盘 ↑↓/Enter/Esc 操作），候选词跟随当前所选引擎
- **分类导航**：首页与各导航页按选项卡组织站点，支持拖拽排序、跨选项卡移动、深浅色主题切换
- **搜索指向切换**：长按首页搜索框上方图示，两侧显示半透明相邻搜索引擎图示，点击或左右拖拽切换（Bootstrap 6 Carousel）；13 个搜索引擎均有独立图示（`img/engine/` 本地 GIF）
- **六个管理页面**：导航数据、版本历史、探索收藏、密码库、工具项目、App 更新，全部在浏览器内完成编辑并同步到本仓库
- **AI 工具管理（xiaolan-mcp）**：配套 MCP 服务 [xiaolan-mcp](https://github.com/xiaolanqqai/xiaolan-mcp) 让 AI 工具通过 GitHub API 读写同一批站点数据（项目库 / 导航 / 版本 / 工具页 / 收藏 / 密码库），Token 在本地网页输入
- **密码库**：`MM-generator` 生成与保管密码规则；`data/MM.json` 使用 PBKDF2-SHA256（10 万次）+ AES-256-CBC 加密，图案密码解锁
- **局域网工具**：`Network Tool` 按网段与常见 Web 端口探测局域网内可访问页面
- **App 更新目录**：`AppUpdater/` 下按项目存放安装包，每个项目提供固定下载直链，自动维护 `info.json` 与 `version.json`
- **Bootstrap 6**：全站基于 Bootstrap 6.0.0-alpha.2（ES Module 引入），弹窗/侧栏使用原生 `<dialog>` 的 Dialog / Drawer 组件
- **性能与安全**：本地化 Bootstrap / Font Awesome（字体子集化）、资源延迟加载、`escapeHtml` / `safeUrl` 全站防注入、`robots.txt` 屏蔽管理页

## 页面一览

| 页面 | 路径 | 说明 |
| --- | --- | --- |
| 首页 | `index.html` | 搜索框 + 分类导航 |
| 更多 | `index/More.html` | 站点收藏与搜索引擎面板 |
| DD 导航 | `index/DD.html` | 独立导航页 |
| 资源下载 | `index/Download.html` | 软件与资源站点 |
| 开发 | `index/Develop.html` | 开发工具与框架文档 |
| AA | `index/AA.htm` | 外部站点随机跳转页 |
| 密码库 | `index/MM-secure.html` | 读取 `data/MM.json`，图案密码解锁（连续输错会临时锁定） |
| 工具跳转 | `index/tool.html` | 读取 `data/tool-projects.json` 渲染工具卡片 |
| 局域网工具 | `index/Tool/Network Tool.html` | 网段 / 端口扫描（另有 `STP.html`、`mm加密.html`） |

## 管理页面

入口：各管理页顶部导航栏（`js/components/manager-component.js` 统一注入）。

| 管理页 | 路径 | 管理内容 |
| --- | --- | --- |
| 导航数据管理 | `index/manager/nav-manager.html` | `data/nav-data.json`：5 个页面的选项卡与站点、更多页特殊栏目 |
| 版本管理 | `index/manager/vol-manager.html` | `data/version-history.json`：版本记录增删改、同步版本信息到导航数据 |
| 探索网页 | `index/manager/explore-manager.html` | `data/explore-data.json`：浏览器收藏 / 最近点击管理 |
| 密码生成器 | `index/manager/MM-generator.html` | `data/MM.json`：加密条目（需图案密码） |
| 工具项目管理 | `index/manager/tool-manager.html` | `data/tool-projects.json` + `index/Tool/` 单页工具 |
| App 更新管理 | `index/manager/app-manager.html` | `AppUpdater/` 项目、安装包与下载主文件 |

### 配置 GitHub Token

管理页写入仓库需要 GitHub Token（仓库写权限）：

1. 在任一管理页点击顶栏「操作日志」按钮打开侧栏
2. 在 Token 注入区粘贴 Token 并保存，凭据存在本机浏览器 `localStorage.github_token`（仅当前浏览器可见，不回显完整值）
3. 同步成功后进入 5 分钟冷却（全站管理页共享倒计时）

### 同步机制

- 所有改动先暂存，点击「同步到 GitHub」后通过 Git Data API（`blobs → tree → commit → ref`）**一次原子提交**写入，全成功或全失败
- `info.json` 等元数据采用浅合并写回，保留 `promptFile` / `libs` / `notes` 等自定义字段
- 同步封装在 `js/github-api-helper.js`，项目名 / 文件名做白名单校验

### 通过 xiaolan-mcp 管理（AI 工具）

除浏览器管理页外，同一批站点数据也可以交给 AI 工具通过 MCP 服务 [xiaolan-mcp](https://github.com/xiaolanqqai/xiaolan-mcp) 读写：

- **覆盖范围**：App 更新项目库、导航数据、版本历史、工具项目、探索收藏、密码库（需在设置页填写图案密码）、通用仓库文件读写与搜索
- **使用方式**：在 MCP 客户端注册 `node <xiaolan-mcp 路径>/server.js`（零依赖，需 Node 18+）；打开本地设置页 `http://127.0.0.1:17321`，粘贴有本仓库写权限的 GitHub Token 并保存，随后 AI 即可直接调用，无需重启
- **写入方式**：与管理页一致，多文件改动经 Git Data API 一次原子提交，内容未变化不产生空提交
- **安全**：Token 只保存在本机 `~/.xiaolan-mcp/config.json`（权限 0600），不经过 AI 对话，也不写入仓库

工具清单（33 个）与配置示例见 [xiaolan-mcp README](https://github.com/xiaolanqqai/xiaolan-mcp)。

## 工具页与 App 更新目录

### 工具页

- `index/tool.html` 作为工具总入口，卡片来自 `data/tool-projects.json`
- 通过 `tool-manager.html` 新增：填写名称、简介并上传单页 HTML 到 `index/Tool/`

### AppUpdater

- 目录结构：`AppUpdater/<项目名>/`，文件夹名即项目名；`info.json` 记录名称、简介、`mainFile` 与创建/更新时间
- **固定下载直链**：`https://xiaolanqqai.cloud-ip.cc/AppUpdater/<项目名>/<mainFile>`，App 端使用该 URL 可持续获取最新包
- **安装包自动清单**：主文件为 apk / zip / exe / bin 等安装包时，同一次提交自动维护 `version.json`（`{version, file}`，版本号从文件名 `-vX.Y.Z` 解析）
- **拖拽自动归类**：文件拖入页面顶部区域，按 `{项目名}-v{版本}.{扩展名}` 归入已有项目或自动新建；最终点「同步到 GitHub」发布
- **目录识别更新**：对绕过管理页直接上传到 `AppUpdater/` 的文件一键建项目、补 `info.json`、迁移散落文件（执行前先列出变更清单）
- **AI 上传接口**：页面导出 `window.AppUpdaterAPI`（v2：`publish` / `publishFiles` / `beginUpload` / `appendChunk` / `commitUpload` / `setMainFile` / `verify`）
  - 给本地 AI 的现成提示词：[`AI.md`](AI.md)；接口与错误对照表见 [`docs/AI-UPLOAD-GUIDE.md`](docs/AI-UPLOAD-GUIDE.md)
- **大小限制**：管理页单文件 40MB（base64 传输）；GitHub 单文件硬上限 100MB，超出请改用 GitHub Releases

## 搜索引擎

`js/search_ajx.js` 与 `index/More.html` 的引擎面板按下标对齐（新增引擎需两处同步）：

| 索引 | 引擎 / 用途 |
| --- | --- |
| 0–2 | 局域网 IP 前缀（`http://192.168.1.x` 等），不启用候选词 |
| 3–12 | 百度、Bing、Google 香港、Yandex、哔哩哔哩、快递 100、Alleba、Daum、goo、DuckDuckGo |

Ahmia、Aleph、abuse.ch 不支持 URL 查询参数（或需一次性隐藏 token），作为「直达入口」卡片展示，不占用引擎索引。

## 数据文件

| 文件 | 说明 |
| --- | --- |
| `data/nav-data.json` | 导航页选项卡与站点、特殊栏目、版本标识 |
| `data/version-history.json` | 版本历史（最新在 `versions[0]`）与依赖信息 |
| `data/explore-data.json` | 探索页收藏与点击记录（由探索管理页维护） |
| `data/tool-projects.json` | 工具跳转页卡片 |
| `data/MM.json` | 密码库密文（AES-256-CBC，单行 base64） |
| `AppUpdater/` | App 更新包、`info.json`、`version.json` |

## 目录结构

```text
.
├─ index.html                首页
├─ index/                    功能页、管理页（manager/）与工具页
├─ data/                     站点数据（JSON / 密文库）
├─ js/                       搜索、GitHub 同步、加密、扫描、公共组件
├─ css/                      样式与主题
├─ webfonts/                 字体（Font Awesome 子集）
├─ AppUpdater/               App 更新目录
├─ docs/                     开发文档：CODE-WIKI.md、AI-UPLOAD-GUIDE.md
├─ AI.md                     给本地 AI 的上传提示词
├─ CNAME                     自定义域名 xiaolanqqai.cloud-ip.cc
├─ robots.txt                屏蔽管理目录与保险库页面
└─ performance-config.js     性能监控配置
```

开发者向的架构与模块说明见 [`docs/CODE-WIKI.md`](docs/CODE-WIKI.md)。

## 最近更新

| 版本 | 日期 | 摘要 |
| --- | --- | --- |
| BETA 5.2 | 2026-12-30 | 为搜索指向剩余 4 个引擎（Alleba / Daum / goo / DuckDuckGo）加入专属 GIF 图示，替换共用的百度兜底图 |
| BETA 5.1 | 2026-12-30 | 首页搜索指向图示支持长按展开两侧半透明相邻引擎图示，点击或拖拽切换（基于 Bootstrap 6 Carousel） |
| BETA 5.0 | 2026-12-30 | 升级 Bootstrap 6.0.0-alpha.2：Modal→Dialog、Offcanvas→Drawer、按钮/提示条/徽章主题类与响应式语法全面迁移 |
| BETA 4.6.9 | 2026-11-13 | 修复 `verify()` 对 gzip/br/deflate 压缩响应的误判，改为按解码后真实字节数比对 |
| BETA 4.6.8 | 2026-11-13 | 发布链路自动维护 `version.json`，版本号从主文件名解析 |
| BETA 4.6.7 | 2026-11-13 | 多文件改为 Git Data API 原子提交；`info.json` 浅合并；`AppUpdaterAPI` 升至 v2 |
| BETA 4.6.6 | 2026-11-05 | 修复删除项目偶发不干净（`getFileSHA` / `getFile` 禁用缓存） |

更早的版本（BETA 4.6.5 及 2026 年之前）保留在 `data/version-history.json`，可在站点「版本管理」页按需查看。

## 本地运行

```bash
# 任意静态文件服务器均可，例如：
python -m http.server 8731 --bind 127.0.0.1
```

不要直接双击 `index.html` 用 `file://` 打开——页面通过 `fetch` 读取 `data/*.json`，需要 HTTP 环境。

## 相关项目

- [xiaolan-mcp](https://github.com/xiaolanqqai/xiaolan-mcp)：面向 AI 工具的 MCP 服务，通过 GitHub API 读写本仓库的项目库、导航、版本、工具页、收藏与密码库，Token 在本地网页输入。
