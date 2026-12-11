# 发布指南（dsh-review-panel）

## 0. 替换占位值

全局把 `YOUR_GITHUB_USER` 替换为你的 GitHub 用户名，涉及：`package.json`（author / repository / homepage / bugs）、`LICENSE`、`community-entry.json`。

> 包名保持 `dsh-review-panel` 不变：本机 profile 以 `file:` 方式挂载源码目录，改包名会破坏挂载。

## 1. 本地验证

```sh
npm run check        # 四个 JS 文件语法检查
node -e "JSON.parse(require('fs').readFileSync('config.example.json'))"  # 模板 JSON 合法
npm pack --dry-run   # 查看将要发布的文件
```

确认 `config.json`（含本机路径）**不在**发布清单里——它已加入 `.gitignore`，发布用 `config.example.json`。

## 2. 建公开仓库并推送

```sh
git init && git add . && git commit -m "feat: multi-source work board with AI distillation"
git remote add origin https://github.com/<user>/dsh-review-panel.git
git push -u origin main
```

## 3. 发布 npm

```sh
npm login
npm publish --access public
```

## 4. 提交插件市场清单 PR

在 https://github.com/awesome-dsh-plugin/awesome-dsh-plugin 提 PR，**新增一个文件**：`data/plugins/anxiaolei__dsh-review-panel.yml`（文件名必须与仓库 slug 一致）。内容见本仓库的 `market-submission.yml`，直接复制即可。不要手改 README（由脚本生成）。

提交前确认：仓库已创建满 1 天、`package.json` 含 `dsh.bundle` 与根目录 `cordis.patch.yml`（本仓库都已满足），并给仓库加上 `dsh-plugin` topic。

类别可用值之一：`tools`（本插件用这个）。合并后站点与 dsh-market 通常一天内自动同步，之后可在 DSH 插件市场搜「dsh-review-panel」安装。

## 5. 验证

在 DSH GUI 插件市场搜索「工作看板」或用包名安装；确认左侧栏入口、多来源卡片、设置面板与蒸馏记录。

## 注意

- 不要给 dshmarket 本体提插件 PR（清单来自策展仓库）。
- 发布前把 `README.md` / `README.en.md` 里的 `<user>` 之类占位替换掉；本文本身不含真实路径。