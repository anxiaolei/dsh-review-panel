# dsh-review-panel · 工作看板

[English](./README.en.md) · [更新日志](./CHANGELOG.md) · [发布指南](./RELEASE.md)

一个 [DeepSeek Harness](https://github.com/deepseek-ai/DeepSeek-Harness) 左侧栏插件：把**多个 AI 工具的历史会话**汇聚成一块可按日 / 周 / 月回看的工作看板，并支持调用对话中可用的模型，把当天材料蒸馏成中文日报。

> 读取会话完全在本机完成，不上传会话原文；蒸馏仅在插件内调用 DSH 自身的 LLM 服务，模型与推理强度由你在设置面板里选择。

## 功能

- **多来源汇聚**：一个面板里查看 DSH 会话、WorkBuddy 工作日志、Codex / ChatGPT、Claude 桌面版、Cursor，以及任意 Markdown / JSONL 日志。每种来源有独立颜色和标签，可单独开关、增删、改路径。
NaN
NaN
NaN
NaN
NaN
NaN
NaN
NaN
NaN

## 支持的数据源

| 类型 | 说明 | 默认目录 |
|---|---|---|
| `dsh` | DSH 会话（`session.v4.jsonl.zstd`，Node 内置 zstd 解码） | `~/.dsh/sessions`（可在来源行的目录里改） |
| `workbuddy` | WorkBuddy 正本日报与会话日志 | `~/WorkBuddy` |
| `codex` | Codex / ChatGPT rollout JSONL | `~/.codex/sessions` |
| `claude` | Claude 桌面版 local-agent-mode-sessions | 视安装方式而定，手动填写 |
| `cursor` | Cursor agent transcript JSONL | `~/.cursor/projects` |
| `markdown` / `jsonl` | 通用日志目录 | 手动填写 |

> 上表是**常见默认值**，不是硬性规定。任何来源的目录都能在设置面板里改成你自己的路径。

## 安装

```sh
dsh plugin --profile web add dsh-review-panel
```

或在 DSH GUI：**插件 → 添加插件 → 输入包名 / 本地目录 → 安装 → 启用**。首次加载需要重启 DSH（host 半区）；之后仅 client 改动刷新页面即可。

从 GitHub 安装（分享给别人）：先 `git clone https://github.com/anxiaolei/dsh-review-panel.git`，再在 DSH GUI 里用「本地目录」选中该文件夹安装即可。装好后打开设置面板配置来源，无需编辑任何文件。

**所有配置都在面板里完成，不需要手动编辑任何文件。**

打开工作看板，点右上角「⚙ 设置」，即可：

- 勾选 / 取消各个来源；
- 「＋ 新增来源」添加任意目录；切换类型时会自动填入该类型的默认名称和路径，也可以自己改；
- 修改 DSH、WorkBuddy、Codex 等来源的目录（DSH 行的目录就是会话根目录，改后需重启 DSH）；
- 勾选「启用每日定时蒸馏」，设置时间和输出目录；
- 在「默认蒸馏模型」里选择对话中可用的模型和推理强度，点「立即蒸馏今日」生成日报，并在「蒸馏记录」里回看。

保存后看板会立即刷新。插件目录里的 `config.json` 只是这些设置的落盘结果，由界面自动写入，**不要手动改**（界面操作会覆盖）。仓库里的 `config.example.json` 仅作为格式参考，普通使用无需复制。

### 环境变量（可选覆盖）

| 变量 | 作用 |
|---|---|
| `DSH_HOME` | DSH 数据目录，默认 `~/.dsh` |
| `WORKBUDDY_HOME` | 覆盖 WorkBuddy 来源目录（分号分隔多个） |
| `AI_REVIEW_OUTPUT` | 覆盖蒸馏输出目录 |
| `DSH_REVIEW_DISTILL=0` | 临时关闭蒸馏 |
| `DSH_REVIEW_WORKBUDDY=0` | 临时关闭 WorkBuddy 来源 |

## 工作原理

| 半区 | 文件 | 职责 |
|---|---|---|
| host | `lib/index.js` | 注册 Web 路由、聚合会话、调度蒸馏 |
| host | `lib/sources.js` | 配置读写与各来源收集器 |
| host | `lib/distill.js` | 蒸馏调用、日报落盘、历史与报告读取 |
| host | `lib/workbuddy.js` | WorkBuddy 日志解析 |
| client | `lib/client.js` | 注入左侧栏入口与全局面板，渲染看板与设置 |

HTTP 路由（前缀 `/plugins/dsh-review`）：

| 路由 | 用途 |
|---|---|
| `GET /state` | 看板数据（60 秒 host 缓存） |
| `GET /models` | 对话可用模型列表 |
| `GET|POST /config` | 读取 / 保存配置 |
| `POST /distill` | 立即蒸馏指定日期 |
| `GET /distill/history` | 蒸馏记录 |
| `GET /distill/report?date=...` | 某次日报与原始材料 |

会话按「用户真实提问时间」（UTC+8）归日；`conversations` 按会话首次提问日归档，`entries` 按每条提问时间归档。

## 兼容性

- DSH `>=0.2.2-rc.1`，Node `>=24`（`node:zlib` 的 `zstdDecompressSync`）。
- 桌面版与 Web 版均可。

## 开发

```sh
npm run check        # 语法检查
npm pack --dry-run   # 查看发布文件
```

## 许可

MIT — 见 [LICENSE](./LICENSE)。