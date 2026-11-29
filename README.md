# agent-skills-zh

<p align="center">
  <img src="docs/banner.png" alt="agent-skills-zh · 4 个开源技能，挑着装或全装" width="100%">
</p>

<p align="center">
  <video src="https://github.com/yysws5566/agent-skills-zh/raw/main/docs/demo.mp4" controls muted playsinline width="100%"></video>
  <br>
  <sub>功能示意动画（非录屏），30 秒 · <a href="https://github.com/yysws5566/agent-skills-zh/blob/main/docs/demo.mp4">视频打不开就点这里</a></sub>
</p>

> 4 个从真实工作流里长出来的中文 Agent Skills——给 Claude Code / OpenClaw / 任何认 SKILL.md 标准的客户端。
> Chinese agent skills forged in real daily workflows. Pure text + scripts, zero bundled binaries.

全部来自实际使用中的项目（内容创作、开发流程、知识蒸馏、游戏开发），不是生成出来凑数的。skillhub 同源在架，这里是可以提 issue 的家。

## 一键安装

```bash
npx skills add yysws5566/agent-skills-zh
```

或按目录单装某一个：`npx skills add yysws5566/agent-skills-zh/<技能目录名>`

## 技能清单

| 技能 | 一句话 | 适合谁 |
|---|---|---|
| [`dev-guard`](dev-guard/) | **开发总闸**：改代码先拷问（牵连什么/老存档认不认/要不要回滚），改完按清单验收，大改加方案门+独立审查，台账落盘可跨对话续验。AI 改码不翻车的流程护栏。 | 让 AI 改自己项目的人 |
| [`expert-team`](expert-team/) | **AI 专家团**：拿不定主意时开团——几个专家背对背各写各的（防互相带偏），再当面吵出真分歧和条件式结论，先算划不划算再动手。不是五个人说一个意思。 | 要做决策、比较多方案的人 |
| [`wanwu-distill`](wanwu-distill/) | **万物蒸馏**：一本书、一个大佬的方法论、一次复盘，蒸成能拦你犯错的清单和照着走的步骤。不知道蒸什么？它像招聘一样帮你挑最值得蒸的源。 | 想把知识变成 AI 技能的人 |
| [`game-forge`](game-forge/) | **游戏大师**：游戏开发全周期把关——界面布局/文案分级/打击感/美术素材/性能/试玩验收，给 three.js、DOM 网页游戏与微信/抖音小游戏。 | 独立游戏开发者 |

> 另有两个独立仓库的姊妹项目：[browser-farm](https://github.com/yysws5566/browser-farm)（Agent 浏览器池）、[adflow](https://github.com/yysws5566/adflow)（信息流广告视频混剪）。

## 许可与免责

- 本仓库全部技能为**自有作品，统一 MIT**（根目录 [LICENSE](LICENSE)）；各技能目录内附 `免责声明.md`（现状提供、不担责、合规责任在使用者）。
- 各技能只做流程方法论与本地脚本，不破解、不绕过任何访问控制，不上传数据；使用效果因项目与环境而异，风险自担。

## 目录结构

```
<技能名>/
  SKILL.md            # 技能入口（frontmatter 带触发词，客户端自动识别）
  references/         # 方法论细节（按需加载，不占上下文）
  scripts/            # 本地校验脚本（零依赖或自带说明）
  免责声明.md          # 各技能独立免责
```
