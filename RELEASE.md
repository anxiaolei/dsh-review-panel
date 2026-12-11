# 发布指南（dsh-review-panel）

## 0. 本地验证

```sh
pnpm run check        # 语法检查
pnpm pack --dry-run   # 确认发布清单
```

`config.json`（含本机路径）已被 `.gitignore` 忽略且**不在** `files` 清单里；发布用 `config.example.json`。

## 1. 首次发布（仅一次，手动）

npm 上还没有该包时必须先手动发一版建立包，之后才能绑定 Trusted Publisher：

```sh
npm login                       # 需 npm 账号已开 2FA（Security key / 恢复码）
npm publish --access public     # 在仓库根目录执行
```

registry 约 1 分钟传播延迟；随后 `curl https://registry.npmjs.org/dsh-review-panel` 应返回 manifest。

## 2. 绑定 Trusted Publishing（OIDC，仅一次）

1. npm 账号开 2FA：`/settings/<user>/tfa`（Security key，指纹/人脸/设备 PIN 均可）。
2. 打开 `https://www.npmjs.com/package/dsh-review-panel/access` → **Add Trusted Publisher connection for GitHub Actions** →
   owner `anxiaolei`、repo `dsh-review-panel`、workflow filename `publish.yml` → 勾 **Allow npm publish**。
3. 初始状态是 **Pending validation**：用 OIDC 真发一次版后变 **Valid**。

仓库里不需要任何 token / secret。

## 3. 以后发版（两步）

```sh
# 1) 改 package.json 的 version 并推送
git add package.json && git commit -m 'chore: release vX.Y.Z' && git push origin main

# 2) 打标签触发 CI 自动发布
git tag vX.Y.Z && git push origin vX.Y.Z
```

`.github/workflows/publish.yml` 会在标签与 `package.json` 版本不一致时直接失败，防止误发。

## 4. 插件市场清单 PR

在 https://github.com/awesome-dsh-plugin/awesome-dsh-plugin 提 PR，**新增文件** `data/plugins/anxiaolei__dsh-review-panel.yml`（文件名须与仓库 slug 一致），
内容见本仓库 `market-submission.yml`。不要手改 README（由脚本生成）。

提交前确认：仓库满 1 天、`package.json` 含 `dsh.bundle` 且根目录有 `cordis.patch.yml`、仓库已加 `dsh-plugin` topic。类别用 `tools`。

条目带上 npm 字段后，他人安装走 npm 镜像，更新按钮才显示「更新 vX.Y.Z」。

## 5. 验证

1. `GET /repos/anxiaolei/dsh-review-panel/actions/workflows` 确认 `Publish to npm` 为 `active`。
2. 推标签后轮询 `GET /actions/runs` 至 `conclusion:success`，检查 job 里 `Publish to npm` 成功。
3. 查 `https://registry.npmjs.org/dsh-review-panel` 的 `dist-tags.latest` 出现新版本。
4. 在 DSH 插件市场搜「工作看板」，确认左侧栏入口、多来源卡片、设置面板与蒸馏记录。

## 注意

- 不要给 dshmarket 本体提插件 PR（清单来自策展仓库）。
- OIDC 发布约 1–2 分钟传播延迟，比 token 方案慢。
