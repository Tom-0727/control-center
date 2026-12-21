# control-center

部署在远端入口服务器（`VM-SG:2c-4g`）、依托 Paseo 生态的多节点控制与 AI 偏好同步服务。

- **开发与部署边界**：在 Mac mini 开发并推送 GitHub，仅在 `VM-SG:2c-4g` 单点部署运行；仓库内不存放运行态数据或凭据。
- **运行态与凭据**：
  - `nodes-skills-manage` 快照与状态目录：`CONTROL_CENTER_STATE_DIR`（默认 `~/.local/state/control-center`）下的 `nodes-skills-manage/`。
  - Paseo 节点清单与配对凭据：`PASEO_DEPLOY_DIR`（默认 `~/paseo-deployment`）。

## 目录结构

- `skills/paseo-nodes-use/`：经 Paseo relay 控制内网/公网节点的 CLI 与 SDK 封装（只装在控制中心）。
- `skills/nodes-skills-manage/`：多节点公共 skills 分发与 Codex/Claude/Gemini 工具软链自愈引擎（只装在控制中心）。
- `plugins/nodes-skills-manage/`：Paseo 原生「公共 Skills」插件，调用 `controller.py`（只装在控制中心）。
- `services/minimax-tts-shim/`：节点侧可选服务（OpenAI TTS -> MiniMax 转接）及语音模式调优脚本，按需装在开启语音模式的节点。

## 验证命令

```bash
python3 -B -m unittest discover -s skills/nodes-skills-manage/tests -q
npm run typecheck
npm run test:plugin
npm run test:paseo-nodes
npm run test:minimax-tts-shim
```

更新插件后在控制中心执行：

```bash
skills/paseo-nodes-use/scripts/node.sh vm-2c-4g plugin reload nodes-skills-manage --json
```
