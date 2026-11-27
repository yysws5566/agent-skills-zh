---
name: skill-workbench
displayName: 技能工作台
description: skill 锻造与评测工作台：写新/重写/裁剪/吸收第三方 skill 精华，六步流程+工程纪律五条；实跑评测——带/不带对照、transcript 审读、触发率测量，静态批判只提名、实跑才裁决。触发词：写skill、造skill、新建skill、升级skill、重写skill、裁剪skill、skill体检、审计skill、评测skill、吸收skill精华、触发词调优、SKILL.md怎么写。排除区：改代码的流程把关走 change-guard；一次性提示词不走本 skill；「该不该装某个 skill」的安装决策不走本 skill。
version: 1.0.0
---

# skill-workbench：锻造 → 实跑裁决

管 skill 的写、验、调优——从起草到打包。核心理念一条：**静态批判只能提名，实跑才能裁决**——光读读不出哪行是 no-op、哪个引导词够不够强、提前收工在哪发生；一切设计判断都是假设，评测机器才是定罪或脱罪的仪器。

## 模式路由（先判模式，一句话报给用户）

| 模式 | 触发 | 走法 |
|---|---|---|
| 锻造 | 写新 skill、重写/升级/裁剪、吸收第三方精华 | 六步全流程 |
| 体检 | 审计已有 skill 找问题 | 只跑 Step 3 四查（+可选 Step 4 实跑） |

## 锻造六步（每步有完成判据，判据不达成不离步）

### Step 0 选调用方式
动手前先定 skill 怎么被触达：模型触发=常驻**上下文成本**；用户触发=零上下文但花人的记忆。只在 agent 必须无提示触达时选模型触发；用户触发技能多到记不住 → 提议做**路由 skill**。
**判据**：方式已定，且一句话向用户报了「付的是哪种成本」。

### Step 1 意图与分支
对话里已有工作流就先挖矿（用了什么工具、步骤顺序、用户纠正过什么、输入输出格式），再补问边界/格式/示例文件/成功标准/依赖。然后**穷举分支**——每种不同的触发方式都是分支，分支就是 Step 3 的披露测试和 description 的触发面。
**判据**：分支穷举且用户确认；抓到用户真会说的**引导词**。

### Step 2 阶梯起草（写 SKILL.md）
- **信息层级四层**：步骤在文件内主位，每步以**可判定的完成判据**收尾（能区分做完/没做完——防提前收工；要穷举处明确「每个 X 都要交代」——定死腿功）；每个分支都用的参考在文件内**同址聚合**（定义/规则/警示一个标题下）；只有部分分支用的参考压进 `references/` 用**上下文指针**披露——指针的**措辞**（不是目标）决定 agent 何时去读。
- **引导词**锚定重复行为：拿预训练概念当 token 用，不写成长句；先找现成词再造新词。
- **description 是顶层指针**：引导词前置、每分支一个触发说法（同一分支的同义词=重复，删）、需要被别的 skill 调用就加 reach 条款。宁可偏易触发（agent 普遍欠触发），但覆盖率来自真分支数，不靠同义词堆砌。
- **工程纪律五条**（自研血泪并入）：① 文档指针化——skill 有可执行宿主（CLI/脚本/API）时 SKILL.md 只写触发词+环境探测+指针，操作细节由宿主按已装版本供出，防文档漂移；② 先探测后行动——正式动作前先拿环境快照（页面先读再操作、数据先验 API 可达再取）；③ 等待=轮询+验证，禁盲 sleep，报 done 前看实现（改文案≠改机制）；④ 失败有剧本——必备故障剧本节：常见失败模式+第一步恢复动作；⑤ 高危动作须确认——cookie 导出/云同步/公网暴露/账号变更/文件覆盖类，单独标注、执行前等用户确认，不混在普通流程里。
- **判据**：每步有可判定判据；每个披露文件在 SKILL.md 点名+读它的条件；正文零「何时使用」（那属于 description）。

### Step 3 修剪提名（静态批判只提名，不定罪）
逐句过四查：**no-op 测试**（这行改变模型默认行为吗？不改=整段删，不修边角）；**重复**（一个含义只住一处，三处复述=该收成一个引导词）；**相关性**（还和 skill 干的事有关系吗）；**超长**（全活着也嫌长→参考压层级、按分支拆）。外加一条总闸：每节过「**删了会坏什么**」测试，答不上来就删。
**判据**：幸存行要么改变行为、要么是承重参考；存疑保留的行登记为假设，带进 Step 4。

### Step 4 实跑裁决（仪器上场）
`scripts/run_eval.py` 跑测试提示（`evals/evals.json` 格式见 `references/schemas.md`），带/不带 skill 对照同批起跑，`agents/grader.md` 评分——**先把对照输出与证据在对话里摆给用户看，再下自己的结论**。读法：

| 仪器 | 裁决什么 |
|---|---|
| 带/不带对照差值 | 整个 skill 是不是 no-op |
| 读 transcript（不只看输出） | 腿功哪里偷懒、提前收工在哪、哪个引导词从没触发、skill 造成的浪费 |
| 同一提示重复跑 | 过程方差＝可预测性本身 |
| description 触发评测 | 每个分支的触发可靠性 |

transcript 里反复出现的同类辅助活也是个裁决：捆成 `scripts/` 里一个脚本。无 harness 环境（无子 agent / 无可脚本 CLI，分档见 `references/platforms.md`）→ **诚实降级**：自己按草案逐条跑测试提示，读自己的 transcript 用同一张表。
**判据**：Step 3 的每个假设都有跑出来的证据（transcript 摘录/差值/触发率），不是重读草案得来的。

### Step 5 按失效模式治（禁泛泛重写）
提前收工→先磨尖完成判据（便宜、局部）；腿功偷懒→提高判据要求或换更强引导词；no-op 定罪→删，或弱词换强词（be thorough→relentless）；超长/步骤被埋→参考压层级、按真上下文边界拆序列；误触发→改 description 指针措辞，先磨尖再内联；过拟合测试用例→泛化（skill 必须活过用户从没写过的提示，针对个例打补丁是坏味道）。
治完回 Step 4 开新迭代目录，循环到：用户满意 / 反馈空转 / 进展停滞。
**判据**：每个修复都点名它治的失效模式 + 逼出它的实跑证据。

### Step 6 触发调优与打包
`scripts/run_loop.py`（需可脚本 agent CLI，`AGENT_CLI` 环境变量可换）拿真实的该触发/不该触发/近似查询调 description，评测集要用户签字；没有 CLI 就手工对着同款查询清单调。打包：**文件夹就是正典产物**，`scripts/package_skill.py` 生成 `.skill` 仅在面向 Claude 时用。
**判据**：最终触发率已测（或用户明确放弃测量），打包件到用户手里。

## 体检模式补充（只审不改时）
跑 Step 3 四查 + 「删了会坏什么」；结构快检走 `scripts/quick_validate.py`（需 PyYAML）；要实锤再上 Step 4。结论按严重度分级输出，别只报条数。

## 红线
- 评分与体检结论独立：效果维度开子 agent 评，禁同上下文自评（写和查同一个脑子必然放水）
- 改第三方 skill：只留改进、改前备份、单轮 ≤10%、不整文重写
- 输出不构成对任何 skill 质量的绝对判定，仅供参考；改不改由用户拍板

## 自检清单（交付前）
□ description 含触发词+排除区 □ 每步有可判定完成判据 □ 每节过「删了会坏什么」 □ 有故障剧本节 □ 高危动作已单独标注 □ Step 3 的假设全部过了实跑 □ 触发率已测或用户放弃 □ 版本号语义化递增、所有副本同步并校验一致

## 参考文件索引（用到才读）
- 术语词汇表（no-op/引导词/信息层级/披露等一切定义，做设计决策时读）→ `references/glossary.md`
- 评测协议（evals/grader/analyzer/comparator 四套 JSON schema）→ `references/schemas.md`
- 平台适配分档（非 Claude Code 平台跑 Step 4/6 前必读）→ `references/platforms.md`
- 评分 agent 提示词 → `agents/grader.md`
- 机器：`scripts/run_eval.py`（对照评测）｜`scripts/run_loop.py`（触发调优）｜`scripts/improve_description.py`、`scripts/generate_report.py`（run_loop 的两个依赖）｜`scripts/quick_validate.py`（结构快检，需 PyYAML）｜`scripts/package_skill.py`（打包）｜`scripts/utils.py`、`scripts/__init__.py`（公共件/包标记）
- 运行依赖：Python 3；PyYAML 仅 quick_validate/package_skill 需要；评测机器需可脚本 agent CLI

## 血统与许可
- 自研部分（工程纪律五条、长度纪律、SKILL.md 主干）：MIT，全文与免责见 [免责声明.md](免责声明.md)
- 第三方组件：**skill-smith by user_59c33bb7（Apache-2.0）**，其内嵌 Anthropic `skill-creator` 与 `writing-great-skills` 精编件。本包对其改动已声明：SKILL.md 中文重写重排；未收录基准/盲比较支路——aggregate_benchmark 脚本、analyzer 与 comparator 两枚 agent、eval-viewer 人审页、assets 下旧静态评审页（锻造主流程不经过它们，schemas.md 里的对应协议仅作可选参考）；其余文件原样保留。Apache-2.0 许可证全文见 [LICENSE.txt](LICENSE.txt)
- 本包由 skill-writing-spec（写作纪律，自研）与 skill-smith（第三方）两线合并；skill-writing-spec 与 skill-gatekeeper 两个旧槽位随本包上架后由作者下架（gatekeeper 的安装门禁内容按「自做自用、极少装包」的使用画像整块裁撤）
