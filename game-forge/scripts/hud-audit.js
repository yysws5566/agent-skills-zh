#!/usr/bin/env node
'use strict';
/*
 * hud-audit.js —— 游戏 UI 反模式静态机检（game-forge 的质检门）
 * 用法：node hud-audit.js <文件或目录> [--min-font 12]
 * 六查：①绝对像素定位 ②写死小字号 ③疑似每帧 DOM 写（轮询）④贴底 fixed 无安全区 ⑤布尔屏幕汤 ⑥疑似全屏常驻面板
 * 退出码：0=干净；1=有发现；2=参数错误或自测失败
 * 自证：node hud-audit.js --selftest（内置坏靶/好靶对拍）
 */
const fs = require('fs');
const path = require('path');

const MIN_FONT_DEFAULT = 12;

function lineOf(text, idx) {
  let n = 1;
  for (let i = 0; i < idx; i++) if (text.charCodeAt(i) === 10) n++;
  return n;
}

function collectFiles(target, out) {
  const st = fs.statSync(target);
  if (st.isFile()) {
    if (/\.(html?|js)$/i.test(target)) out.push(target); // 单文件也只扫 html/js——md 里的示例代码会误报（见账本001）
    return out;
  }
  for (const name of fs.readdirSync(target)) {
    if (name === 'node_modules' || name === '.git' || name.startsWith('.')) continue;
    const p = path.join(target, name);
    const s = fs.statSync(p);
    if (s.isDirectory()) collectFiles(p, out);
    else if (/\.(html?|js)$/i.test(name)) out.push(p);
  }
  return out;
}

/* 取 CSS 声明块：<style> 内块 + 行内 style 属性，统一成 [{css, line}] */
function declarationBlocks(text) {
  const blocks = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m;
  while ((m = re.exec(text))) {
    if (!/style\s*=/.test(m[1])) blocks.push({ css: m[2], line: lineOf(text, m.index) });
  }
  const inline = /style\s*=\s*"([^"]*)"/g;
  while ((m = inline.exec(text))) blocks.push({ css: m[1], line: lineOf(text, m.index) });
  return blocks;
}

function scanText(text, name, minFont) {
  const findings = [];
  const add = (level, rule, detail, line) =>
    findings.push({ level, rule, detail: detail.slice(0, 90), line });

  const blocks = declarationBlocks(text);

  // ① 绝对像素定位：同一声明块里 position:absolute + ≥100px 的 left/top/right/bottom
  for (const b of blocks) {
    if (!/position\s*:\s*absolute/i.test(b.css)) continue;
    const pos = b.css.match(/(?:^|;)\s*(left|top|right|bottom)\s*:\s*(\d{2,})px/i);
    if (pos && parseInt(pos[2], 10) >= 100) {
      add('FAIL', '绝对像素定位', `${name}:${b.line} ${pos[1]}:${pos[2]}px + position:absolute——换分辨率即错位，改锚点+flex`, b.line);
    }
  }

  // ② 写死小字号
  const fontRe = /font-size\s*:\s*([0-9.]+)px/g;
  let fm;
  while ((fm = fontRe.exec(text))) {
    const v = parseFloat(fm[1]);
    if (v < minFont) add('WARN', '写死小字号', `${name}:${lineOf(text, fm.index)} font-size:${fm[1]}px（<${minFont}px 手机上读不清，改 rem 随 UI 缩放）`, lineOf(text, fm.index));
  }

  // ③ 疑似每帧 DOM 写（HUD 轮询）
  const domWrites = (text.match(/\.(textContent|innerText|innerHTML)\s*=/g) || []).length;
  if (domWrites >= 3 && /requestAnimationFrame|setAnimationLoop/.test(text)) {
    add('WARN', '疑似每帧 DOM 写', `${name}: DOM 赋值 ${domWrites} 处且带 rAF 循环——HUD 应事件驱动（game.on(...)），逐处确认`);
  }

  // ④ 贴底 fixed 无安全区
  if (/position\s*:\s*fixed/i.test(text) && /bottom\s*:\s*0/i.test(text) && !/safe-area-inset/.test(text)) {
    add('WARN', '贴底 fixed 无安全区', `${name}: 有 bottom:0 的 fixed 元素但全文件无 safe-area-inset——全面屏手势条会吃掉按钮`);
  }

  // ⑤ 布尔屏幕汤
  const screenFlags = new Set();
  const flagRe = /\b(isPaused|isMenuOpen|inSettings|inShop|inInventory|menuOpen|showSettings)\b/g;
  let fl;
  while ((fl = flagRe.exec(text))) screenFlags.add(fl[1]);
  if (screenFlags.size >= 3) {
    add('WARN', '布尔屏幕汤', `${name}: ${[...screenFlags].join('/')} 多个屏幕布尔——改屏幕栈 push/pop，防双开死态`);
  }

  // ⑥ 疑似全屏常驻面板：行内 style 宽高都 ≥70% 且容器无 modal/menu/dialog 类
  const divRe = /<div([^>]*)>/g;
  let dm;
  while ((dm = divRe.exec(text))) {
    const attrs = dm[1];
    if (/modal|menu|dialog|loading|mask/i.test(attrs)) continue;
    const w = attrs.match(/width\s*:\s*([7-9]\d|100)%/);
    const h = attrs.match(/height\s*:\s*([7-9]\d|100)%/);
    if (w && h) add('WARN', '疑似全屏常驻面板', `${name}:${lineOf(text, dm.index)} div 宽高 ${w[1]}%×${h[1]}% 无弹窗类名——常驻 HUD 应 ≤25% 视口，全屏内容收进弹窗/抽屉`, lineOf(text, dm.index));
  }

  return findings;
}

function selftest() {
  const BAD = [
    '<style>.box{position:absolute;top:640px;left:320px}</style>',
    '<div style="font-size:9px">提示</div>',
    'hpEl.textContent=player.hp; scoreEl.textContent=score; tipEl.innerHTML=t;',
    'function loop(){ requestAnimationFrame(loop); hpEl.textContent=player.hp; }',
    '<div style="position:fixed;bottom:0;left:0;width:100%">按钮</div>',
    'let isPaused=false,inSettings=false,menuOpen=false;',
    '<div style="position:fixed;width:100%;height:90%;top:0;left:0">面板</div>',
  ].join('\n');
  const GOOD = [
    '<style>html{font-size:clamp(14px,2.2vmin,22px)}',
    '.hud{position:fixed;top:0;left:0;display:flex;gap:0.5rem}',
    '.bar{bottom:calc(0px + env(safe-area-inset-bottom))}}</style>',
    '<div class="hud" style="bottom:env(safe-area-inset-bottom)">hp</div>',
    "game.on('hp', v => hpEl.style.width = v + '%');",
    'screens.push(pausePage); screens.pop();',
  ].join('\n');
  const badFindings = scanText(BAD, 'bad-fixture', MIN_FONT_DEFAULT);
  const goodFindings = scanText(GOOD, 'good-fixture', MIN_FONT_DEFAULT);
  const badRules = new Set(badFindings.map(f => f.rule));
  const problems = [];
  if (badRules.size < 5) problems.push(`坏靶只检出 ${badRules.size}/6 类（${[...badRules].join(',')}）`);
  if (goodFindings.length !== 0) problems.push(`好靶误报 ${goodFindings.length} 条：${goodFindings.map(f => f.rule).join(',')}`);
  if (problems.length) {
    console.error('selftest FAILED: ' + problems.join('；'));
    process.exit(2);
  }
  console.log(`selftest passed: 坏靶检出 ${badFindings.length} 条覆盖 ${badRules.size}/6 类，好靶 0 误报`);
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) { selftest(); return; }
  const minFontIdx = args.indexOf('--min-font');
  const minFont = minFontIdx >= 0 ? parseInt(args[minFontIdx + 1], 10) || MIN_FONT_DEFAULT : MIN_FONT_DEFAULT;
  const target = args.find(a => !a.startsWith('--') && a !== String(minFont));
  if (!target || !fs.existsSync(target)) {
    console.error('用法: node hud-audit.js <文件或目录> [--min-font 12] | --selftest');
    process.exit(2);
  }
  const files = collectFiles(target, []);
  const all = [];
  for (const f of files) all.push(...scanText(fs.readFileSync(f, 'utf8'), f, minFont));
  for (const f of all) console.log(`${f.level}  [${f.rule}] ${f.detail}`);
  const fails = all.filter(f => f.level === 'FAIL').length;
  const warns = all.length - fails;
  console.log(`—— 扫描 ${files.length} 文件：FAIL ${fails}，WARN ${warns}（FAIL>0 必须回炉；WARN 逐条确认）`);
  process.exit(all.length ? 1 : 0);
}

main();
