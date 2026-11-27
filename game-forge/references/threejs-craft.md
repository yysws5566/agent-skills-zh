# three.js 增量坑速查（r186 基准）

只收"版本新事实"和"排查表"——系统教学去官方文档。改现有项目先看它锁的 three 版本，跨版本 API 会挪。
**标签约定：本篇未单独标注的条目均为 [模式]（上游 r186 实证结论）；本机跑过验证的单独标 [已验证]。**

## 版本事实（老教程杀手）

- `THREE.Clock` r183 起弃用 → 用 `THREE.Timer`，循环里 `timer.update()` 后取 `getDelta()`
- `examples/js/` r148 已删、`build/three.min.js` r161 已删 → 只剩 ES module + import map（或打包器）
- r155 起物理光照：方向光强度参考 2-3，老教程的 0.5 会全黑
- 裸 `import 'three'` 必须 import map 解析（HTML 里映射 "three" 和 "three/addons/"，addons 路径结尾带 `/`）

## dt 纪律

```js
timer.update();
const dt = Math.min(Math.max(timer.getDelta(), 0), 0.1); // 负值→0，巨值→0.1 封顶
```

- r186 的 Timer 混帧时间戳可能给**负 delta**——不钳会抽干固定步长累积器，模拟冻结
- 隐藏页回来的巨 dt 钳到 0.1，多余的墙钟时间直接丢（这就是追帧策略，别拿它当真实计时）

## 分辨率=性能预算

- `setPixelRatio` 起步 `Math.min(devicePixelRatio, 1.5)`；×2 的 ratio 画 4 倍像素
- 自适应降档：连测几秒帧时间，超预算按 0.25 步降到下限（如 1.0），恢复用独立阈值+冷却防振荡

## 黑屏排查表（按序查）

1. 场景无灯 + `MeshStandardMaterial` → 纯黑。先换 `MeshNormalMaterial` 验证几何体，再补光/环境贴图
2. 相机在原点（钻在物体里/背对）→ 拉开 `camera.position.set(3,2,5)` 再 lookAt
3. 循环里没调 `renderer.render(scene, camera)`
4. WebGPU 路线：`await renderer.init()` 没调就 render → 报 backend 未初始化

## resize 三件套（漏一个就拉伸）

```js
camera.aspect = w/h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
```

## 阴影（三个开关+一次拟合）

`renderer.shadowMap.enabled` ｜ 灯 `castShadow` ｜ 每个 mesh `castShadow`/`receiveShadow`——少任何一个都没影子。
方向光影机是正交的，要贴场景拟合：`shadow.camera.left/right/top/bottom/near/far` 收紧，`mapSize` 2048 起；调试挂 `new THREE.CameraHelper(light.shadow.camera)`。阴影痤疮调 `shadow.bias`（小负值）和 `normalBias`。
点光影一盏渲染六面（贵）——投影只给一盏方向光，其他用假阴影。

## 颜色发灰/发白

- 颜色贴图必须 `tex.colorSpace = THREE.SRGBColorSpace`；normal/roughness/metalness 贴图保持 linear（别乱设）
- GLTFLoader 自带的贴图已标好，只管自己 TextureLoader 拉的
- 后处理链（EffectComposer）必须以 `OutputPass` 收尾，否则色调映射和 sRGB 输出转换不跑
- 环境光强度用 `scene.environmentIntensity`（r163+）调

## GLTF 模型

- **一个动画根一个 AnimationMixer**，所有 action 从它出；每帧 `mixer.update(dt)`；dt 是秒不是毫秒
- 切换动画用 `next.reset().play(); current.crossFadeTo(next, 0.3, false)`
- `load` 异步：mixer/引用声明在外层，回调里赋值；或 `await loader.loadAsync(url)`
- 模型加载了但看不见：九成是没灯（PBR 材质）或尺度不对（glTF 单位是米，0.01 缩放的资产极小）
- DRACO/KTX2：r185 起解码器自带路径自动找；老版本要 `setDecoderPath` 指到同版本 three 的库文件
- 导出器烤进子节点的 scale/rotation 会坑人：先 traverse 打印层级（名+变换）再依赖某个节点的局部变换；枢纽点歪了就重新挂个干净 Object3D 当父级

## 上游

蒸馏自 awesome-gamedev-agent-skills 的 threejs-scene-setup / threejs-materials-lighting / threejs-gltf-loading（r186，MIT），坑结论保留原文语义。
