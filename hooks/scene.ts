// Builds the winter scene as one SVG string. Pure vector, CSS animation only.
export const W = 1600
export const H = 900

export type SceneState = {
  /** Context fill, 0 to 1 (smoothed and quantized by the caller). */
  ctx: number
  /** Snowfall level, 0 to 1. */
  level: number
  /** Flake count multiplier from the intensity setting. */
  scale: number
}

export const STAGES = [
  'Peaceful Christmas evening',
  'Moderate snowfall',
  'Heavy snowfall',
  'Blizzard',
  'Extreme snowstorm',
  'Christmas Superstorm',
] as const

export function stageOf(ctx: number): number {
  const p = ctx * 100
  if (p <= 25) return 0
  if (p <= 50) return 1
  if (p <= 70) return 2
  if (p <= 85) return 3
  if (p <= 95) return 4
  return 5
}

function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const f1 = (n: number) => Number(n.toFixed(1))

type Pool = { u: number; v: number; w: number; j: number }[]
function pool(n: number, seed: number): Pool {
  const r = rng(seed)
  return Array.from({ length: n }, () => ({ u: r(), v: r(), w: r(), j: r() }))
}
const FAR = pool(260, 11)
const MID = pool(190, 23)
const NEAR = pool(100, 37)

const LIGHT_COLORS = ['#D62839', '#FFD166', '#A8DFFF', '#5ed49b']

type Tree = { x: number; base: number; h: number; w: number }

function tiers(t: Tree) {
  const { x, base, h, w } = t
  return [
    { top: base - h, bot: base - h * 0.55, half: w * 0.28 },
    { top: base - h * 0.8, bot: base - h * 0.28, half: w * 0.4 },
    { top: base - h * 0.52, bot: base - h * 0.04, half: w * 0.5 },
  ].map(o => ({ ...o, x }))
}

function pine(t: Tree, fill: string, snow = true): string {
  const parts = tiers(t).map(o => {
    const body = `<path d="M${o.x} ${f1(o.top)}L${f1(o.x + o.half)} ${f1(o.bot)}L${f1(o.x - o.half)} ${f1(o.bot)}Z" fill="${fill}"/>`
    if (!snow) return body
    const k = 0.5
    const my = o.top + (o.bot - o.top) * k
    return (
      body +
      `<path d="M${o.x} ${f1(o.top)}L${f1(o.x + o.half * k)} ${f1(my)}L${f1(o.x - o.half * k)} ${f1(my)}Z" fill="#f5faff" opacity=".88"/>`
    )
  })
  const trunk = `<rect x="${t.x - 6}" y="${f1(t.base - t.h * 0.05)}" width="12" height="${f1(t.h * 0.07)}" fill="#2b1b16"/>`
  return trunk + parts.join('')
}

function treeLights(t: Tree, salt: number): string {
  let out = ''
  let n = salt
  for (const o of tiers(t)) {
    for (const f of [0.5, 0.88]) {
      for (const side of [-1, 1]) {
        const px = f1(o.x + side * o.half * f * 0.92)
        const py = f1(o.top + (o.bot - o.top) * f)
        const c = LIGHT_COLORS[n % 4]
        const k = n % 4
        out +=
          `<circle cx="${px}" cy="${py}" r="6" fill="${c}" opacity=".2"/>` +
          `<circle class="l${k}" style="animation-delay:-${(n * 0.37) % 3}s" cx="${px}" cy="${py}" r="2.6" fill="${c}"/>`
        n++
      }
    }
  }
  return out
}

function snowflakes(
  list: Pool,
  count: number,
  o: { x: number; layerMult: number; rMin: number; rMax: number; dur: number; fill: string; opacity: number; cls: string; sway: boolean },
): string {
  let out = ''
  const span = W + o.x * o.layerMult
  for (let i = 0; i < Math.min(count, list.length); i++) {
    const p = list[i]!
    const cx = f1(-o.x * o.layerMult + p.u * span)
    const r = f1(lerp(o.rMin, o.rMax, p.w))
    const dur = f1(o.dur * (0.8 + p.j * 0.5))
    const delay = f1(-p.v * dur)
    const flake = `<circle class="${o.cls}" style="animation-duration:${dur}s;animation-delay:${delay}s" cx="${cx}" cy="0" r="${r}"/>`
    out += o.sway
      ? `<g class="sw" style="animation-duration:${f1(3 + p.j * 3)}s;animation-delay:-${f1(p.u * 5)}s">${flake}</g>`
      : flake
  }
  return `<g fill="${o.fill}" opacity="${o.opacity}">${out}</g>`
}

// "Built with a heart by Saurabh Mukhekar", drawn as outlines so the scene stays pure vector.
const FOOTER = '<g id="foot"><path d="M1205 870.7V876.3H1208.4Q1210 876.3 1210.8 875.6Q1211.6 874.9 1211.6 873.5Q1211.6 872.1 1210.8 871.4Q1210 870.7 1208.4 870.7ZM1205 864.4V869H1208.1Q1209.6 869 1210.4 868.4Q1211.1 867.9 1211.1 866.7Q1211.1 865.5 1210.4 865Q1209.6 864.4 1208.1 864.4ZM1203 862.7H1208.3Q1210.6 862.7 1211.9 863.7Q1213.2 864.7 1213.2 866.5Q1213.2 867.9 1212.5 868.7Q1211.9 869.5 1210.6 869.7Q1212.1 870.1 1213 871.1Q1213.8 872.2 1213.8 873.7Q1213.8 875.8 1212.4 876.9Q1211 878 1208.5 878H1203ZM1217.1 873.5V866.5H1219V873.4Q1219 875 1219.6 875.8Q1220.3 876.7 1221.5 876.7Q1223.1 876.7 1223.9 875.7Q1224.8 874.7 1224.8 873V866.5H1226.7V878H1224.8V876.2Q1224.1 877.3 1223.2 877.8Q1222.3 878.3 1221.1 878.3Q1219.2 878.3 1218.1 877.1Q1217.1 875.8 1217.1 873.5ZM1221.8 866.2ZM1230.6 866.5H1232.5V878H1230.6ZM1230.6 862H1232.5V864.4H1230.6ZM1236.4 862H1238.3V878H1236.4ZM1244.1 863.3V866.5H1248V868H1244.1V874.2Q1244.1 875.6 1244.5 876Q1244.9 876.4 1246.1 876.4H1248V878H1246.1Q1243.9 878 1243.1 877.2Q1242.2 876.4 1242.2 874.2V868H1240.9V866.5H1242.2V863.3ZM1256.1 866.5H1258L1260.3 875.5L1262.7 866.5H1264.9L1267.3 875.5L1269.6 866.5H1271.5L1268.5 878H1266.3L1263.8 868.6L1261.3 878H1259.1ZM1274.4 866.5H1276.2V878H1274.4ZM1274.4 862H1276.2V864.4H1274.4ZM1282.1 863.3V866.5H1285.9V868H1282.1V874.2Q1282.1 875.6 1282.4 876Q1282.8 876.4 1284 876.4H1285.9V878H1284Q1281.8 878 1281 877.2Q1280.2 876.4 1280.2 874.2V868H1278.8V866.5H1280.2V863.3ZM1298 871.1V878H1296.1V871.1Q1296.1 869.5 1295.5 868.7Q1294.8 867.9 1293.5 867.9Q1292 867.9 1291.1 868.9Q1290.3 869.8 1290.3 871.5V878H1288.4V862H1290.3V868.3Q1290.9 867.3 1291.8 866.8Q1292.8 866.2 1294 866.2Q1295.9 866.2 1297 867.5Q1298 868.7 1298 871.1ZM1350 872.3Q1350 870.2 1349.1 869Q1348.3 867.8 1346.8 867.8Q1345.3 867.8 1344.4 869Q1343.6 870.2 1343.6 872.3Q1343.6 874.3 1344.4 875.5Q1345.3 876.7 1346.8 876.7Q1348.3 876.7 1349.1 875.5Q1350 874.3 1350 872.3ZM1343.6 868.3Q1344.2 867.2 1345.1 866.7Q1346 866.2 1347.2 866.2Q1349.3 866.2 1350.6 867.9Q1351.9 869.6 1351.9 872.3Q1351.9 875 1350.6 876.6Q1349.3 878.3 1347.2 878.3Q1346 878.3 1345.1 877.8Q1344.2 877.3 1343.6 876.3V878H1341.7V862H1343.6ZM1359.8 879.1Q1359 881.1 1358.3 881.7Q1357.5 882.4 1356.3 882.4H1354.8V880.8H1355.9Q1356.6 880.8 1357.1 880.4Q1357.5 880.1 1358 878.7L1358.4 877.8L1353.7 866.5H1355.7L1359.3 875.5L1362.9 866.5H1364.9ZM1383.4 863.2V865.2Q1382.3 864.6 1381.2 864.4Q1380.2 864.1 1379.2 864.1Q1377.5 864.1 1376.6 864.8Q1375.7 865.4 1375.7 866.6Q1375.7 867.6 1376.3 868.2Q1376.9 868.7 1378.6 869L1379.8 869.2Q1382.1 869.7 1383.3 870.8Q1384.4 871.9 1384.4 873.8Q1384.4 876 1382.9 877.1Q1381.4 878.3 1378.5 878.3Q1377.4 878.3 1376.2 878.1Q1375 877.8 1373.6 877.3V875.2Q1374.9 875.9 1376.1 876.3Q1377.3 876.6 1378.5 876.6Q1380.3 876.6 1381.2 875.9Q1382.2 875.2 1382.2 873.9Q1382.2 872.8 1381.5 872.2Q1380.8 871.5 1379.2 871.2L1378 871Q1375.6 870.5 1374.6 869.5Q1373.6 868.5 1373.6 866.8Q1373.6 864.8 1375 863.6Q1376.4 862.4 1378.9 862.4Q1380 862.4 1381.1 862.6Q1382.3 862.8 1383.4 863.2ZM1392.7 872.2Q1390.4 872.2 1389.6 872.8Q1388.7 873.3 1388.7 874.5Q1388.7 875.5 1389.3 876.1Q1390 876.7 1391.1 876.7Q1392.7 876.7 1393.6 875.6Q1394.6 874.5 1394.6 872.6V872.2ZM1396.5 871.4V878H1394.6V876.3Q1394 877.3 1393 877.8Q1392 878.3 1390.6 878.3Q1388.9 878.3 1387.8 877.3Q1386.8 876.3 1386.8 874.7Q1386.8 872.7 1388.1 871.7Q1389.4 870.8 1392 870.8H1394.6V870.6Q1394.6 869.3 1393.7 868.6Q1392.9 867.8 1391.3 867.8Q1390.4 867.8 1389.4 868.1Q1388.5 868.3 1387.6 868.8V867Q1388.7 866.6 1389.6 866.4Q1390.6 866.2 1391.5 866.2Q1394 866.2 1395.3 867.5Q1396.5 868.8 1396.5 871.4ZM1400.2 873.5V866.5H1402.1V873.4Q1402.1 875 1402.7 875.8Q1403.3 876.7 1404.6 876.7Q1406.1 876.7 1407 875.7Q1407.9 874.7 1407.9 873V866.5H1409.8V878H1407.9V876.2Q1407.2 877.3 1406.3 877.8Q1405.4 878.3 1404.2 878.3Q1402.2 878.3 1401.2 877.1Q1400.2 875.8 1400.2 873.5ZM1404.9 866.2ZM1420.3 868.3Q1420 868.1 1419.6 868Q1419.3 867.9 1418.8 867.9Q1417.2 867.9 1416.4 869Q1415.5 870 1415.5 872V878H1413.6V866.5H1415.5V868.3Q1416.1 867.3 1417.1 866.7Q1418 866.2 1419.4 866.2Q1419.6 866.2 1419.8 866.3Q1420 866.3 1420.3 866.3ZM1427.5 872.2Q1425.2 872.2 1424.4 872.8Q1423.5 873.3 1423.5 874.5Q1423.5 875.5 1424.1 876.1Q1424.8 876.7 1425.9 876.7Q1427.5 876.7 1428.5 875.6Q1429.4 874.5 1429.4 872.6V872.2ZM1431.3 871.4V878H1429.4V876.3Q1428.8 877.3 1427.8 877.8Q1426.8 878.3 1425.4 878.3Q1423.7 878.3 1422.6 877.3Q1421.6 876.3 1421.6 874.7Q1421.6 872.7 1422.9 871.7Q1424.2 870.8 1426.8 870.8H1429.4V870.6Q1429.4 869.3 1428.6 868.6Q1427.7 867.8 1426.1 867.8Q1425.2 867.8 1424.2 868.1Q1423.3 868.3 1422.4 868.8V867Q1423.5 866.6 1424.4 866.4Q1425.4 866.2 1426.3 866.2Q1428.8 866.2 1430.1 867.5Q1431.3 868.8 1431.3 871.4ZM1443.4 872.3Q1443.4 870.2 1442.6 869Q1441.7 867.8 1440.2 867.8Q1438.7 867.8 1437.9 869Q1437 870.2 1437 872.3Q1437 874.3 1437.9 875.5Q1438.7 876.7 1440.2 876.7Q1441.7 876.7 1442.6 875.5Q1443.4 874.3 1443.4 872.3ZM1437 868.3Q1437.6 867.2 1438.5 866.7Q1439.4 866.2 1440.7 866.2Q1442.8 866.2 1444.1 867.9Q1445.4 869.6 1445.4 872.3Q1445.4 875 1444.1 876.6Q1442.8 878.3 1440.7 878.3Q1439.4 878.3 1438.5 877.8Q1437.6 877.3 1437 876.3V878H1435.1V862H1437ZM1458.1 871.1V878H1456.2V871.1Q1456.2 869.5 1455.5 868.7Q1454.9 867.9 1453.6 867.9Q1452.1 867.9 1451.2 868.9Q1450.3 869.8 1450.3 871.5V878H1448.4V862H1450.3V868.3Q1451 867.3 1451.9 866.8Q1452.8 866.2 1454 866.2Q1456 866.2 1457 867.5Q1458.1 868.7 1458.1 871.1ZM1468.6 862.7H1471.7L1475.6 873.1L1479.5 862.7H1482.6V878H1480.6V864.6L1476.6 875.1H1474.5L1470.6 864.6V878H1468.6ZM1486.4 873.5V866.5H1488.3V873.4Q1488.3 875 1488.9 875.8Q1489.6 876.7 1490.9 876.7Q1492.4 876.7 1493.3 875.7Q1494.2 874.7 1494.2 873V866.5H1496V878H1494.2V876.2Q1493.5 877.3 1492.6 877.8Q1491.6 878.3 1490.5 878.3Q1488.5 878.3 1487.4 877.1Q1486.4 875.8 1486.4 873.5ZM1491.2 866.2ZM1499.9 862H1501.8V871.5L1507.4 866.5H1509.8L1503.7 871.9L1510 878H1507.6L1501.8 872.4V878H1499.9ZM1521.6 871.1V878H1519.7V871.1Q1519.7 869.5 1519.1 868.7Q1518.5 867.9 1517.2 867.9Q1515.7 867.9 1514.8 868.9Q1513.9 869.8 1513.9 871.5V878H1512V862H1513.9V868.3Q1514.6 867.3 1515.5 866.8Q1516.4 866.2 1517.6 866.2Q1519.6 866.2 1520.6 867.5Q1521.6 868.7 1521.6 871.1ZM1535.2 871.8V872.7H1526.5Q1526.7 874.7 1527.7 875.7Q1528.8 876.7 1530.6 876.7Q1531.7 876.7 1532.8 876.4Q1533.8 876.2 1534.8 875.6V877.4Q1533.8 877.8 1532.7 878.1Q1531.6 878.3 1530.5 878.3Q1527.8 878.3 1526.2 876.7Q1524.6 875.1 1524.6 872.4Q1524.6 869.6 1526.1 867.9Q1527.6 866.2 1530.2 866.2Q1532.5 866.2 1533.9 867.7Q1535.2 869.2 1535.2 871.8ZM1533.3 871.2Q1533.3 869.7 1532.5 868.8Q1531.6 867.8 1530.2 867.8Q1528.6 867.8 1527.7 868.7Q1526.7 869.6 1526.6 871.2ZM1538.2 862H1540.1V871.5L1545.8 866.5H1548.2L1542.1 871.9L1548.4 878H1546L1540.1 872.4V878H1538.2ZM1555.7 872.2Q1553.4 872.2 1552.5 872.8Q1551.6 873.3 1551.6 874.5Q1551.6 875.5 1552.3 876.1Q1553 876.7 1554.1 876.7Q1555.7 876.7 1556.6 875.6Q1557.6 874.5 1557.6 872.6V872.2ZM1559.5 871.4V878H1557.6V876.3Q1556.9 877.3 1556 877.8Q1555 878.3 1553.6 878.3Q1551.8 878.3 1550.8 877.3Q1549.8 876.3 1549.8 874.7Q1549.8 872.7 1551.1 871.7Q1552.4 870.8 1554.9 870.8H1557.6V870.6Q1557.6 869.3 1556.7 868.6Q1555.9 867.8 1554.3 867.8Q1553.3 867.8 1552.4 868.1Q1551.5 868.3 1550.6 868.8V867Q1551.6 866.6 1552.6 866.4Q1553.6 866.2 1554.5 866.2Q1557 866.2 1558.2 867.5Q1559.5 868.8 1559.5 871.4ZM1570 868.3Q1569.7 868.1 1569.3 868Q1568.9 867.9 1568.5 867.9Q1566.9 867.9 1566 869Q1565.2 870 1565.2 872V878H1563.3V866.5H1565.2V868.3Q1565.8 867.3 1566.7 866.7Q1567.7 866.2 1569 866.2Q1569.2 866.2 1569.5 866.3Q1569.7 866.3 1570 866.3Z" fill="#F5FAFF" stroke="#101B35" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke" opacity=".9"/><path d="M1319.8 880.0C1302.8 868.0 1310.8 858.0 1319.8 865.0C1328.8 858.0 1336.8 868.0 1319.8 880.0Z" fill="#D62839" stroke="#101B35" stroke-width="2.5" paint-order="stroke"/></g>'

export function buildScene(s: SceneState): string {
  const ctx = clamp(s.ctx)
  const level = clamp(s.level)
  const stage = stageOf(ctx)
  const wind = [14, 40, 90, 170, 260, 360][stage]!
  const sway = [8, 12, 20, 34, 46, 60][stage]!
  const gust = [0, 0, 0, 60, 120, 210][stage]!
  const gustDur = [0, 0, 0, 18, 10, 6][stage]!
  const lightSpeed = stage === 5 ? 0.45 : stage === 4 ? 0.7 : 1
  const frost = clamp((ctx - 0.3) / 0.7) * 0.8
  const haze = clamp((ctx - 0.5) / 0.5) * 0.5
  const dark = ctx * 0.55
  const aurora = clamp(1 - ctx * 1.35)
  const nFar = Math.round((40 + 170 * level) * s.scale)
  const nMid = Math.round((18 + 130 * level) * s.scale)
  const nNear = Math.round((6 + 70 * level) * s.scale)

  const css =
    `@keyframes lf{0%,100%{opacity:1}45%{opacity:.4}70%{opacity:.85}}` +
    `.l0,.l1,.l2,.l3{transform-box:fill-box;transform-origin:center}` +
    `.l0{animation:lf ${f1(2.7 * lightSpeed)}s ease-in-out infinite}` +
    `.l1{animation:lf ${f1(3.3 * lightSpeed)}s ease-in-out infinite}` +
    `.l2{animation:lf ${f1(2.1 * lightSpeed)}s ease-in-out infinite}` +
    `.l3{animation:lf ${f1(3.9 * lightSpeed)}s ease-in-out infinite}` +
    `@keyframes tw{0%,100%{opacity:.35}50%{opacity:1}}` +
    `.st{animation:tw 6s ease-in-out infinite}` +
    `@keyframes au{from{transform:translate(-40px,0) scaleY(.85);opacity:.45}to{transform:translate(50px,-12px) scaleY(1.1);opacity:.85}}` +
    `.au{animation:au 14s ease-in-out infinite alternate}.au2{animation-duration:19s;animation-delay:-6s}` +
    `@keyframes pa{from{transform:translateX(-10px)}to{transform:translateX(10px)}}` +
    `@keyframes pb{from{transform:translateX(-18px)}to{transform:translateX(18px)}}` +
    `@keyframes pc{from{transform:translateX(-28px)}to{transform:translateX(28px)}}` +
    `.pa{animation:pa 80s ease-in-out infinite alternate}` +
    `.pb{animation:pb 60s ease-in-out infinite alternate}` +
    `.pc{animation:pc 45s ease-in-out infinite alternate}` +
    `@keyframes wf{0%,100%{opacity:.92}40%{opacity:.72}55%{opacity:1}75%{opacity:.82}}` +
    `.wf{animation:wf 3.1s ease-in-out infinite}.wf2{animation-duration:2.3s;animation-delay:-1s}` +
    `@keyframes sm{0%{transform:translate(0,0) scale(.6);opacity:0}15%{opacity:.5}100%{transform:translate(${f1(30 + wind * 0.4)}px,-110px) scale(2.2);opacity:0}}` +
    `.sm{transform-box:fill-box;transform-origin:center;animation:sm 7s ease-out infinite}` +
    `@keyframes fa{from{transform:translate(0,-60px)}to{transform:translate(${wind}px,980px)}}` +
    `@keyframes fb{from{transform:translate(0,-60px)}to{transform:translate(${f1(wind * 0.8)}px,980px)}}` +
    `@keyframes fc{from{transform:translate(0,-60px)}to{transform:translate(${f1(wind * 0.5)}px,980px)}}` +
    `.fa{animation:fa linear infinite}.fb{animation:fb linear infinite}.fc{animation:fc linear infinite}` +
    `@keyframes sw{from{transform:translateX(-${sway}px)}to{transform:translateX(${sway}px)}}` +
    `.sw{animation:sw ease-in-out infinite alternate}` +
    `@keyframes gu{from{transform:translateX(-${gust}px)}to{transform:translateX(${gust}px)}}` +
    `.gu{animation:gu ${gustDur || 10}s ease-in-out infinite alternate}` +
    `@keyframes sp{from{transform:rotate(0)}to{transform:rotate(360deg)}}` +
    `.sp{transform-box:fill-box;transform-origin:center;animation:sp 7s linear infinite}` +
    `.sp2{animation-duration:11s;animation-direction:reverse}` +
    `@keyframes hz{0%,100%{opacity:.85}50%{opacity:1}}` +
    `.hz{animation:hz 8s ease-in-out infinite}` +
    `@keyframes lt{0%,5%,100%{opacity:0}1%{opacity:.9}2%{opacity:.15}3%{opacity:.75}4%{opacity:0}}` +
    `@keyframes lt4{0%,5%,100%{opacity:0}1%{opacity:.3}2%{opacity:.05}3%{opacity:.22}4%{opacity:0}}` +
    `.lt{opacity:0;animation:${stage === 5 ? 'lt 7s' : 'lt4 19s'} linear infinite}` +
    `@keyframes pu{0%,100%{opacity:.1}50%{opacity:.28}}` +
    `.pu{animation:pu 5s ease-in-out infinite}`

  const defs =
    `<defs>` +
    `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1330"/><stop offset=".45" stop-color="#101B35"/><stop offset=".72" stop-color="#3a2a5c"/><stop offset="1" stop-color="#6b4a7c"/></linearGradient>` +
    `<linearGradient id="gnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6f0fb"/><stop offset=".5" stop-color="#b9cde6"/><stop offset="1" stop-color="#7f98c0"/></linearGradient>` +
    `<linearGradient id="au1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5ef2c0" stop-opacity="0"/><stop offset=".4" stop-color="#5ef2c0" stop-opacity=".55"/><stop offset="1" stop-color="#7a6cf0" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="au2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8dfff" stop-opacity="0"/><stop offset=".5" stop-color="#b58cf2" stop-opacity=".45"/><stop offset="1" stop-color="#5ef2c0" stop-opacity="0"/></linearGradient>` +
    `<radialGradient id="warm"><stop offset="0" stop-color="#FFD166" stop-opacity=".85"/><stop offset="1" stop-color="#FFD166" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="soft"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".55" stop-color="#eaf5ff" stop-opacity=".55"/><stop offset="1" stop-color="#eaf5ff" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="fr" cx=".5" cy=".5" r=".75"><stop offset=".45" stop-color="#dff0ff" stop-opacity="0"/><stop offset="1" stop-color="#dff0ff" stop-opacity=".9"/></radialGradient>` +
    `<radialGradient id="hz" cx=".5" cy=".55" r=".7"><stop offset="0" stop-color="#cfe2f7" stop-opacity=".55"/><stop offset="1" stop-color="#e6f0fb" stop-opacity=".9"/></radialGradient>` +
    `</defs>`

  const r = rng(5)
  let stars = ''
  for (let i = 0; i < 55; i++) {
    const x = Math.round(r() * W)
    const y = Math.round(r() * 330)
    stars += `<circle class="st" style="animation-delay:-${f1(r() * 6)}s" cx="${x}" cy="${y}" r="${f1(0.6 + r() * 1.3)}" fill="#f5faff" opacity="${f1(0.4 + r() * 0.5)}"/>`
  }

  const auroraSvg =
    `<g opacity="${f1(aurora * 0.9)}">` +
    `<path class="au" d="M-100 260 C200 120 500 220 800 110 S1300 190 1700 90 L1700 330 C1300 420 1000 300 700 380 S100 400 -100 330Z" fill="url(#au1)"/>` +
    `<path class="au au2" d="M-100 330 C300 230 600 330 900 210 S1400 280 1700 200 L1700 420 C1300 470 900 400 600 460 S100 470 -100 420Z" fill="url(#au2)"/>` +
    `</g>`

  const farTrees: Tree[] = []
  const rt = rng(77)
  for (let x = -20; x < W + 40; x += 55 + Math.round(rt() * 40)) {
    farTrees.push({ x, base: 590 + Math.round(rt() * 12), h: 80 + Math.round(rt() * 50), w: 46 })
  }
  const far = farTrees.map(t => pine(t, '#18284a', false)).join('')

  const litTrees: Tree[] = [
    { x: 160, base: 690, h: 230, w: 130 },
    { x: 380, base: 665, h: 180, w: 105 },
    { x: 620, base: 680, h: 215, w: 120 },
    { x: 860, base: 660, h: 165, w: 95 },
    { x: 1460, base: 675, h: 200, w: 115 },
    { x: 1580, base: 660, h: 160, w: 90 },
  ]
  const lit = litTrees.map((t, i) => pine(t, '#0f3326') + treeLights(t, i * 7)).join('')

  const roofLights = (() => {
    let o = ''
    for (let i = 0; i < 9; i++) {
      const f = i / 8
      for (const side of [0, 1]) {
        const x = side === 0 ? 1042 + f * 148 : 1190 + f * 148
        const y = side === 0 ? 612 - f * 92 : 520 + f * 92
        const k = (i + side) % 4
        o +=
          `<circle cx="${f1(x)}" cy="${f1(y + 4)}" r="5.5" fill="${LIGHT_COLORS[k]}" opacity=".22"/>` +
          `<circle class="l${k}" style="animation-delay:-${f1(i * 0.4)}s" cx="${f1(x)}" cy="${f1(y + 4)}" r="2.6" fill="${LIGHT_COLORS[k]}"/>`
      }
    }
    return o
  })()

  const cabin =
    `<ellipse cx="1190" cy="748" rx="250" ry="30" fill="url(#warm)" opacity=".35" class="wf"/>` +
    `<rect x="1070" y="608" width="240" height="118" fill="#4a2f22"/>` +
    `<path d="M1070 632H1310M1070 656H1310M1070 680H1310M1070 704H1310" stroke="#3a2318" stroke-width="3"/>` +
    `<rect x="1268" y="520" width="26" height="62" fill="#5a3a2c"/><rect x="1262" y="514" width="38" height="9" fill="#f5faff"/>` +
    `<path d="M1042 614L1190 516L1338 614Z" fill="#2b1b16"/>` +
    `<path d="M1030 620L1190 508L1350 620L1334 620L1190 524L1046 620Z" fill="#f5faff"/>` +
    roofLights +
    `<circle cx="1115" cy="662" r="46" fill="url(#warm)" class="wf"/><circle cx="1265" cy="662" r="46" fill="url(#warm)" class="wf wf2"/>` +
    `<rect x="1092" y="642" width="46" height="40" fill="#FFD166" class="wf"/><rect x="1242" y="642" width="46" height="40" fill="#FFD166" class="wf wf2"/>` +
    `<path d="M1115 642V682M1092 662H1138M1265 642V682M1242 662H1288" stroke="#4a2f22" stroke-width="3"/>` +
    `<rect x="1170" y="648" width="40" height="78" fill="#6b3b25"/>` +
    `<circle cx="1190" cy="676" r="13" fill="none" stroke="#174D3A" stroke-width="5"/><circle cx="1190" cy="663" r="4" fill="#D62839"/>` +
    `<circle class="sm" cx="1281" cy="506" r="9" fill="#C9D6E8" opacity=".35"/>` +
    `<circle class="sm" style="animation-delay:-2.4s" cx="1281" cy="506" r="9" fill="#C9D6E8" opacity=".35"/>` +
    `<circle class="sm" style="animation-delay:-4.8s" cx="1281" cy="506" r="9" fill="#C9D6E8" opacity=".35"/>`

  const fg =
    pine({ x: 70, base: 930, h: 560, w: 300 }, '#0a2219') +
    pine({ x: 1530, base: 930, h: 500, w: 270 }, '#0a2219')

  const snowFar = snowflakes(FAR, nFar, { x: wind, layerMult: 0.5, rMin: 1, rMax: 1.9, dur: lerp(22, 11, level), fill: '#f5faff', opacity: 0.75, cls: 'fc', sway: false })
  const snowMid = snowflakes(MID, nMid, { x: wind, layerMult: 0.8, rMin: 2, rMax: 3.6, dur: lerp(13, 6.5, level), fill: '#eaf5ff', opacity: 0.85, cls: 'fb', sway: stage >= 2 })
  const snowNear = snowflakes(NEAR, nNear, { x: wind, layerMult: 1.2, rMin: 4, rMax: 8.5, dur: lerp(9, 3.8, level), fill: 'url(#soft)', opacity: 0.95, cls: 'fa', sway: true })
  const snow =
    `<g class="${gust ? 'gu' : ''}">${snowFar}${snowMid}</g>` + `<g class="${gust ? 'gu' : ''}">${snowNear}</g>`

  const crystal = (x: number, y: number, k: number) =>
    `<path transform="translate(${x} ${y}) scale(${k})" d="M0-40V40M-35-20L35 20M-35 20L35-20M-8-32L0-24L8-32M-8 32L0 24L8 32" stroke="#e6f4ff" stroke-width="3" fill="none" stroke-linecap="round"/>`
  const crystals =
    frost > 0.15
      ? `<g opacity="${f1(frost)}">${crystal(70, 70, 1.4)}${crystal(1530, 80, 1.1)}${crystal(1500, 840, 1.5)}${crystal(100, 830, 1)}</g>`
      : ''

  const vortex =
    stage === 5
      ? `<g opacity=".5"><g class="sp"><path d="M800 430m-420 0a420 150 0 0 1 420-150" stroke="#eaf5ff" stroke-width="16" fill="none" stroke-linecap="round" opacity=".5"/><path d="M800 430m420 0a420 150 0 0 1-420 150" stroke="#eaf5ff" stroke-width="16" fill="none" stroke-linecap="round" opacity=".5"/></g><g class="sp sp2"><path d="M800 430m-250 0a250 90 0 0 1 250-90" stroke="#cfe2f7" stroke-width="10" fill="none" stroke-linecap="round" opacity=".5"/><path d="M800 430m250 0a250 90 0 0 1-250 90" stroke="#cfe2f7" stroke-width="10" fill="none" stroke-linecap="round" opacity=".5"/></g></g>`
      : ''

  const lightning =
    stage >= 4
      ? `<rect class="lt" width="${W}" height="${H}" fill="#dbe9ff"/>` +
        `<path class="lt" d="M1180 0L1120 210L1175 220L1090 430L1140 440L1050 640" stroke="#f4f8ff" stroke-width="5" fill="none" stroke-linejoin="round"/>`
      : ''

  const tint = stage === 5 ? `<rect class="pu" width="${W}" height="${H}" fill="#7a1d46"/>` : ''

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">` +
    `<style>${css}</style>` +
    defs +
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>` +
    `<g opacity="${f1(clamp(1 - ctx * 1.1))}">${stars}</g>` +
    `<circle cx="300" cy="140" r="26" fill="#f5faff" opacity="${f1(0.85 * (1 - ctx * 0.8))}"/>` +
    auroraSvg +
    `<rect width="${W}" height="${H}" fill="#070d1f" opacity="${f1(dark)}"/>` +
    tint +
    `<path d="M0 600Q300 530 650 585T1300 570T1600 590V900H0Z" fill="#1c2c52"/>` +
    `<g class="pa">${far}</g>` +
    `<path d="M0 650Q400 600 800 645T1600 630V900H0Z" fill="#cfe0f3"/>` +
    `<g class="pb">${lit}${cabin}</g>` +
    `<path d="M-50 700Q300 668 700 705T1650 690V900H-50Z" fill="url(#gnd)"/>` +
    `<g class="pc">${fg}</g>` +
    `<g opacity="${f1(haze)}"><rect class="hz" width="${W}" height="${H}" fill="url(#hz)"/></g>` +
    vortex +
    snow +
    `<rect width="${W}" height="${H}" fill="url(#fr)" opacity="${f1(frost)}"/>` +
    crystals +
    lightning +
    FOOTER +
    `</svg>`
  )
}
