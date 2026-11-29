# 开发示例：验收记录

本页保留 GitHub 项目开发示例的真实验收与专项审计覆盖；插件层回归、发布校验和通用边界见 [验证范围与已知边界](<../../verification.md>)。

## 真实 Harness / 模型 / Git 验收

2026-11-06，在 DeepSeek Harness **0.2.1-rc.5** 中加载完整开发示例，在新的隔离 Git 仓库里执行了用户需求处理路径。首发沿用该内核与示例；此前本地开发快照编号不是本次公开版本序列。该版本仍使用已移除的嵌套 `request` spec，因此这轮验收是历史记录，不是当前最低版本（见下）。

| 验收项 | 观测结果 |
| --- | --- |
| 完整图 | 首发验收使用 51 节点、78 边；当前未发布示例为 63 节点、103 边（新增 backlog 水位、分支/worktree、draft PR、brief、外部 merge、Human self-merge fallback 和默认清理） |
| 需求 | 6 个真实需求全部实现、审查、批准并在隔离仓库中本地合并 |
| 原生模型执行 | 14 次：工程 7 次、审查 7 次 |
| 同刻并发 | 3 个工程师与 3 个审查者的原生子会话同时存在并执行，总并发 6 |
| Human 隔离 | 4 项待审批时，其余 2 项审查继续运行 |
| 同 ID 返修 | 一项经过 Human 修改请求；ID/worktreePath 不变，工程轮次、产物、审查均进入第 2 轮 |
| 完成计数 | 84 次节点执行、8/8 packets 完成、0 失败 |
| 独立检查 | 逐项验证变更范围、洁净 HEAD、不可变产物/审查绑定、合并祖先关系和额外边界断言 |
| 合并后测试 | 79/79 通过 |
| 工作目录 | 首发时 6 个 detached worktree 全部保留；当前未发布模型已改为 `auto/req-*` 分支 + attached worktree |
| 停止 | 所有包结束到 idle 后明确停止验收作业，无残留执行 |

实跑覆盖了**用户需求分派、工程/审查池、Human 返修/批准、本地集成与保留**，不代表每个图分支都调用了真实模型。挖掘/风险审批、busy 重排、真实 Git 冲突恢复和故障注入由实际 CLI/Git 加确定性模型桩验证。当前未发布的分支/draft PR 模型使用本地 bare remote 与 test-only fake `gh` 回归，**没有对真实 GitHub 执行 push/开 PR/外部 merge 验收**；真实运行前必须由用户配置 `gh` token 并在目标仓库验证。

2026-11-22 补充：DSH **0.2.2-rc.2** 起 `SubagentActivationSpec` 改为顶层 `prompt`/`parent`/`cwd`/`agentOptions`，插件已随之修正，`engines.dsh` 提升为 `>=0.2.2-rc.2`。当日在本机 0.2.2-rc.5 上用真实模型跑过单 agent 节点冒烟（packet `completed`、outcome `complete`、输出 `{"ok":true}`），完整开发示例尚未在 0.2.2 线重跑。同轮把示例业务存储升级到 `version: 3`（seed 轮转、在途水位、显式 claim 恢复）；旧库被拒绝，需要新的 dataRoot。

首发时节点队列仍为限高列表，并曾用真实浏览器验证内部滚动、键盘 PageDown、刷新后保留位置和 Human 卡片不被挤出视口。当前未发布看板已改为每节点彩色方块网格，保留网格内部滚动；该项 UI 改动由脚本回归覆盖，未改动审批策略。

## 示例专项审计

- 示例另外覆盖：ignored 文件合并/清理保护、超过十秒的普通锁竞争、连续合法返修、旧审批或 snapshot 跨轮重放，以及显式 snapshot 对账。
- review admission 专项覆盖：重复 admission 幂等、旧 artifact 返回 `superseded`、未 admission 的 `record-review` 被拒绝、缺少 review 的 stranded `human-pending` 恢复为 `reviewing`。
