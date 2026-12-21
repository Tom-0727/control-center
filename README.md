# control-center

部署在入口服务器（`VM-SG:2c-4g`）、依托 Paseo 生态的多节点控制与 AI 偏好同步服务。在 Mac mini 开发、仅在 `VM-SG:2c-4g` 单点运行，仓库内不保存任何运行态数据或节点凭据。

核心模块：

- **Paseo 节点控制**（`skills/paseo-nodes-use`）：按名称定位经 Paseo relay 连接的内网/公网节点，执行任务、shell 与文件传输。
- **节点全局 Skills 与工具软链管理**（`skills/nodes-skills-manage`）：统一盘点和分发公共 skills，保留节点专属技能，并自动校验/修复 Codex、Claude、Gemini（Antigravity）指向本机 `~/.agents/` 的软链（不覆盖各节点自己的 `AGENTS.md` 内容）。
- **Paseo 公共 Skills 界面**（[独立插件](plugins/nodes-skills-manage/README.md)）：提供节点状态、上游更新差异、快照更新和确认分发，与 agent 共用 `controller.py`。
- **节点侧可选服务**（[MiniMax 语音合成转接](services/minimax-tts-shim/README.md)）：按需安装在开启 Paseo 语音模式的节点，与控制面解耦。

## 目录设计

```text
skills/<skill名>/SKILL.md             # 控制中心专用 skills 唯一源
plugins/<插件名>/                      # Paseo 原生插件，独立于 Paseo 源码
services/<服务名>/                     # 节点侧可选常驻服务
AGENTS.md                             # 仓库约定
CLAUDE.md                             # 指向 AGENTS.md
```

- 仓库不设项目级 skills 目录，也不在仓内保存 `.private/` 运行态。`nodes-skills-manage` 运行态外置到 `CONTROL_CENTER_STATE_DIR`（默认 `~/.local/state/control-center`），节点清单与凭据从 `PASEO_DEPLOY_DIR`（默认 `~/paseo-deployment`）读取。
- 入口服务器将控制面 skills 软链到 `~/.agents/skills/<skill名>`（并由 `nodes-skills-manage` 维护 Claude/Gemini 软链）；这些技能只装在控制中心，不进公共分发集合。
- `SKILL.md` 的 frontmatter 只写通用的 `name` 和 `description`，目录名与 `name` 一致。
- 公开仓库，不存放节点地址、serverId、配对链接、token 等敏感信息。

## 飞书

飞书使用官方 `lark-cli` 执行操作。全局技能 `lark-suite` 直接登记为官方来源（[发现索引](https://open.feishu.cn/lark-cli/skills/isolated/.well-known/agent-skills/index.json)），保持官方原版，由 `nodes-skills-manage` 检查更新、校验 SHA-256 并分发到所有节点；本仓库不保存副本。

每台需要使用飞书的节点单独安装 CLI 并授权，安装依赖 Node.js/npm：

```bash
npm install -g @larksuite/cli@latest
lark-cli config init
lark-cli auth login
lark-cli auth status
```

按 CLI 提示创建或配置企业自建应用，申请实际需要的权限并完成用户授权；管理员审批后可能需要重新登录授予新增权限。日常调用显式使用 `--as user`，凭证由本机 CLI 管理。分发技能不会复制 CLI 或登录态；已配置的机器无需重新创建应用。

节点升级 CLI 用包管理器（如上面的 `npm install -g`）。`lark-cli update` 和 `npx skills add larksuite/cli` 会同时改写节点全局 skills；统一分发的 `lark-suite` 被改动后，下次同步会停在冲突，不会被静默覆盖。
