# agent-skills-zh

> 6 个从真实工作流里长出来的中文 Agent Skills——给 Claude Code / OpenClaw / 任何认 SKILL.md 标准的客户端。
> Chinese agent skills forged in real daily workflows. Pure text + scripts, zero bundled binaries.

全部来自实际使用中的项目（浏览器自动化、内容创作、开发流程、知识蒸馏），不是生成出来凑数的。skillhub 同源在架，这里是可以提 issue 的家。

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
| [`reverse-prompt`](reverse-prompt/) | **提示词逆向工程师**：看到结果，反推过程——图片/视频/音频/文本素材逆向拆解成可直接复制的生成提示词，适配 Midjourney、SD、可灵、即梦、Suno、Runway 等主流平台。 | 内容创作者、AIGC 玩家 |
| [`skill-workbench`](skill-workbench/) | **技能工作台**：写新/重写/裁剪/吸收第三方 skill 精华，六步流程+工程纪律；实跑评测（带/不带对照、触发率测量）——静态批判只提名，实跑才裁决。 | 写 skill 的人 |

> 另有两个独立仓库的姊妹项目：[browser-farm](https://github.com/yysws5566/browser-farm)（Agent 浏览器池）、[adflow](https://github.com/yysws5566/adflow)（信息流广告视频混剪）。

## 每个技能的免责与许可

- 本仓库代码：MIT（根目录 [LICENSE](LICENSE)）。除 `skill-workbench` 外，各技能均为独立实现，各自目录内附 `免责声明.md`（现状提供、不担责、合规责任在使用者）。
- [`skill-workbench`](skill-workbench/)：由第三方 **Apache License 2.0** 技能收编合并、中文化并重构而来（原许可证保留于其目录 `LICENSE.txt`，修改声明见 `NOTICE.txt`）。
- 各技能只做流程方法论与本地脚本，不破解、不绕过任何访问控制，不上传数据；使用效果因项目与环境而异，风险自担。

## 目录结构

```
<技能名>/
  SKILL.md            # 技能入口（frontmatter 带触发词，客户端自动识别）
  references/         # 方法论细节（按需加载，不占上下文）
  scripts/            # 本地校验脚本（零依赖或自带说明）
  免责声明.md          # 各技能独立免责
```
