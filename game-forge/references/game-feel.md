# 游戏手感（juice）配方

加打击感/反馈时读。前提：机制本身已经对了——手感是叠在对的动作上的反馈，不是修机制。

## 0. 核心原则 [模式]

一次"爽"的命中 = **100ms 内 5-8 个小反馈叠在一起**：音效、粒子、顿帧、闪白、击退、小震屏、跳字。单个都便宜，叠起来才读得出"打击感"。

两条铁律：
1. **夸大是瞬态的**——夸完必须回落静止。永远压扁不弹回=新常态，反馈失效。
2. **分量跟事件重要性走**——脚步不吃震屏，小怪不吃顿帧，Boss 死亡才全套。全部满配=晕+掩盖真打击。

## 1. 反馈通道菜单

音效 ｜ 粒子 ｜ 震屏 ｜ 顿帧 ｜ 闪白/闪色 ｜ 击退 ｜ 缓动弹跳 ｜ 跳字。

起步选 2-3 个，试玩读不清再加，读到就停（上限 4）。

## 2. 震屏：trauma 衰减模型 [模式]

不用随机抖（每帧 rand = 静电噪音），用**trauma（冲击量）0..1 衰减**驱动：

```js
// shake = trauma²  → 小打击几乎不动，大打击猛；每帧衰减到 0 自行停止
let trauma = 0, t = 0;
const DECAY = 1.2, MAX_OFF = [12, 8], MAX_ROLL = 0.1; // roll 用于相机微转
function addTrauma(a){ trauma = Math.min(trauma + a, 1); } // 打击是累加不是覆盖
function tickShake(dt){
  if (trauma <= 0) return;
  trauma = Math.max(trauma - DECAY * dt, 0);
  const s = trauma * trauma;
  t += dt * 30;
  // sin 采样=平滑噪声；震的是"相机视觉偏移"，不是角色物理体
  camOffset.x = MAX_OFF[0] * s * Math.sin(t * 1.7);
  camOffset.y = MAX_OFF[1] * s * Math.sin(t * 2.3);
}
```

- **只震视觉层**：three.js 里震相机（或把场景挂在一个 Group 里偏移它），角色物理坐标不动——震身体会让碰撞/瞄准全部失同步。
- trauma² 是关键：0.2 的冲击只有 0.04 的位移，1.0 的冲击满位移——层次自然出来。

## 3. 顿帧（hit-stop）[模式]

命中的瞬间世界停 50-120ms，是最强的"分量"工具，也最容易被滥用：

```js
let stopId = 0;
function hitStop(dur = 0.08, scale = 0.05){
  stopId++; const my = stopId;
  timeScale = scale;                       // 世界走 5% 速度
  setTimeout(() => { if (stopId === my) timeScale = 1; }, dur * 1000); // 真实时间恢复
}
```

- 恢复必须走**真实时间**（setTimeout/performance.now），不能走游戏时间——timeScale=0 时游戏计时器永远不响，卡死。
- `stopId` 防**重叠截断**：两次命中差 30ms，旧计时器不能提前结束新顿帧——只有最新一次有权恢复。
- 连击里每次 impact 至多触发 1 次；持续伤害不触发。
- 只给中/大档事件；routine 动作出现顿帧=打回。

## 4. 挤压拉伸 + 回弹（the pop）[模式]

```js
function pop(el){
  el.style.transform = 'scale(1.3, 0.7)';           // 事件瞬间压扁
  el.animate([{transform:'scale(1.3,0.7)'},{transform:'scale(1,1)'}],
    {duration:180, easing:'cubic-bezier(0.34,1.56,0.64,1)'}); // back ease：过冲再落回
}
```

- 拉伸一轴就压另一轴（体积守恒的错觉）。
- **缓动别用线性**：线性=机械=死。回弹类用 back/elastic（过冲），落定类用 ease-out。
- 瞬态：动画结束回 1，不留变形。

## 5. 三档反馈包 [模式]

把全游戏的反馈定成三档预设，事件归档，分量全局一致：

```js
const FEEDBACK = {
  small : sfx('tick') + shake(0.15),
  medium: sfx('hit')  + shake(0.4)  + hitStop(0.05) + particles(6),
  large : sfx('boom') + shake(0.8)  + hitStop(0.12) + particles(30) + flash(0.06),
};
```

暴击/连击里程碑/成就升级走 large；拾取走 small；普通命中 medium。新事件先问"哪一档"，不临时拍数字。

## 6. 坑清单

- 震角色身体 → 碰撞瞄准失同步。只震相机/视觉容器。
- 每帧随机偏移 → 静电噪音感。sin 采样+trauma 衰减。
- 用游戏时间恢复顿帧 → timeScale=0 卡死。真实时间。
- 每帧连击都顿帧 → 游戏锁死感。每 impact 一次。
- 两次顿帧重叠 → 旧的提前恢复。新 id 做主。
- 全线性缓动 → 机器人感。回弹/落定各有专属曲线。
- 夸大不回落 → 成为新常态，反馈失效。全部回 1。
- 全事件满配 → 晕+真打击被淹没。三档分包。
- 反馈阻塞输入（长冻结/不可取消动画）→ 手感变"钝"。顿帧 ≤0.12s，输入缓冲放行。
- 尊重 `prefers-reduced-motion`：震屏/闪烁类给关掉的口子（无障碍，也是防晕）。
