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
const FAR = pool(220, 11)
const MID = pool(165, 23)
const NEAR = pool(85, 37)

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

// "Crafted with a heart by Saurabh Mukhekar | www.blogsaays.com", drawn as outlines so the scene stays pure vector.
const FOOTER = '<g class="fl"><g class="fg"><path d="M929.8 797.9V800.1Q928.8 799.1 927.6 798.6Q926.4 798.1 925.1 798.1Q922.4 798.1 921.1 799.7Q919.7 801.3 919.7 804.4Q919.7 807.4 921.1 809Q922.4 810.6 925.1 810.6Q926.4 810.6 927.6 810.1Q928.8 809.6 929.8 808.7V810.8Q928.7 811.6 927.5 811.9Q926.3 812.3 925 812.3Q921.5 812.3 919.5 810.2Q917.5 808 917.5 804.4Q917.5 800.7 919.5 798.5Q921.5 796.4 925 796.4Q926.3 796.4 927.5 796.8Q928.8 797.1 929.8 797.9ZM939.6 802.3Q939.3 802.1 938.9 802Q938.5 801.9 938.1 801.9Q936.5 801.9 935.6 803Q934.8 804 934.8 806V812H932.9V800.5H934.8V802.3Q935.4 801.3 936.3 800.7Q937.3 800.2 938.6 800.2Q938.8 800.2 939.1 800.3Q939.3 800.3 939.6 800.3ZM946.8 806.2Q944.5 806.2 943.6 806.8Q942.7 807.3 942.7 808.5Q942.7 809.5 943.4 810.1Q944.1 810.7 945.2 810.7Q946.8 810.7 947.7 809.6Q948.7 808.5 948.7 806.6V806.2ZM950.6 805.4V812H948.7V810.3Q948 811.3 947.1 811.8Q946.1 812.3 944.7 812.3Q942.9 812.3 941.9 811.3Q940.9 810.3 940.9 808.7Q940.9 806.7 942.2 805.7Q943.4 804.8 946 804.8H948.7V804.6Q948.7 803.3 947.8 802.6Q947 801.8 945.4 801.8Q944.4 801.8 943.5 802.1Q942.6 802.3 941.7 802.8V801Q942.7 800.6 943.7 800.4Q944.7 800.2 945.6 800.2Q948.1 800.2 949.3 801.5Q950.6 802.8 950.6 805.4ZM960.3 796V797.6H958.4Q957.4 797.6 957 798Q956.6 798.4 956.6 799.5V800.5H959.8V802H956.6V812H954.7V802H952.9V800.5H954.7V799.7Q954.7 797.8 955.6 796.9Q956.5 796 958.5 796ZM963.7 797.3V800.5H967.6V802H963.7V808.2Q963.7 809.6 964.1 810Q964.5 810.4 965.6 810.4H967.6V812H965.6Q963.5 812 962.6 811.2Q961.8 810.4 961.8 808.2V802H960.4V800.5H961.8V797.3ZM979.9 805.8V806.7H971.2Q971.3 808.7 972.4 809.7Q973.4 810.7 975.3 810.7Q976.4 810.7 977.4 810.4Q978.4 810.2 979.4 809.6V811.4Q978.4 811.8 977.4 812.1Q976.3 812.3 975.2 812.3Q972.5 812.3 970.9 810.7Q969.2 809.1 969.2 806.4Q969.2 803.6 970.8 801.9Q972.3 800.2 974.9 800.2Q977.2 800.2 978.5 801.7Q979.9 803.2 979.9 805.8ZM978 805.2Q978 803.7 977.1 802.8Q976.3 801.8 974.9 801.8Q973.3 801.8 972.4 802.7Q971.4 803.6 971.3 805.2ZM990.5 802.3V796H992.4V812H990.5V810.3Q989.9 811.3 989 811.8Q988.1 812.3 986.9 812.3Q984.8 812.3 983.5 810.6Q982.2 809 982.2 806.3Q982.2 803.6 983.5 801.9Q984.8 800.2 986.9 800.2Q988.1 800.2 989 800.7Q989.9 801.2 990.5 802.3ZM984.1 806.3Q984.1 808.3 985 809.5Q985.8 810.7 987.3 810.7Q988.8 810.7 989.7 809.5Q990.5 808.3 990.5 806.3Q990.5 804.2 989.7 803Q988.8 801.8 987.3 801.8Q985.8 801.8 985 803Q984.1 804.2 984.1 806.3ZM1001.9 800.5H1003.8L1006.1 809.5L1008.5 800.5H1010.7L1013.1 809.5L1015.4 800.5H1017.3L1014.3 812H1012.1L1009.6 802.6L1007.1 812H1004.9ZM1020.2 800.5H1022.1V812H1020.2ZM1020.2 796H1022.1V798.4H1020.2ZM1027.9 797.3V800.5H1031.8V802H1027.9V808.2Q1027.9 809.6 1028.3 810Q1028.6 810.4 1029.8 810.4H1031.8V812H1029.8Q1027.6 812 1026.8 811.2Q1026 810.4 1026 808.2V802H1024.6V800.5H1026V797.3ZM1043.8 805.1V812H1041.9V805.1Q1041.9 803.5 1041.3 802.7Q1040.6 801.9 1039.4 801.9Q1037.8 801.9 1036.9 802.9Q1036.1 803.8 1036.1 805.5V812H1034.2V796H1036.1V802.3Q1036.7 801.3 1037.7 800.8Q1038.6 800.2 1039.8 800.2Q1041.8 800.2 1042.8 801.5Q1043.8 802.7 1043.8 805.1ZM1095.8 806.3Q1095.8 804.2 1094.9 803Q1094.1 801.8 1092.6 801.8Q1091.1 801.8 1090.2 803Q1089.4 804.2 1089.4 806.3Q1089.4 808.3 1090.2 809.5Q1091.1 810.7 1092.6 810.7Q1094.1 810.7 1094.9 809.5Q1095.8 808.3 1095.8 806.3ZM1089.4 802.3Q1090 801.2 1090.9 800.7Q1091.8 800.2 1093 800.2Q1095.1 800.2 1096.4 801.9Q1097.7 803.6 1097.7 806.3Q1097.7 809 1096.4 810.6Q1095.1 812.3 1093 812.3Q1091.8 812.3 1090.9 811.8Q1090 811.3 1089.4 810.3V812H1087.5V796H1089.4ZM1105.7 813.1Q1104.9 815.1 1104.1 815.7Q1103.3 816.4 1102.1 816.4H1100.6V814.8H1101.7Q1102.4 814.8 1102.9 814.4Q1103.3 814.1 1103.8 812.7L1104.2 811.8L1099.5 800.5H1101.5L1105.1 809.5L1108.7 800.5H1110.7ZM1129.2 797.2V799.2Q1128.1 798.6 1127 798.4Q1126 798.1 1125 798.1Q1123.3 798.1 1122.4 798.8Q1121.5 799.4 1121.5 800.6Q1121.5 801.6 1122.1 802.2Q1122.7 802.7 1124.4 803L1125.6 803.2Q1128 803.7 1129.1 804.8Q1130.2 805.9 1130.2 807.8Q1130.2 810 1128.7 811.1Q1127.2 812.3 1124.3 812.3Q1123.2 812.3 1122 812.1Q1120.8 811.8 1119.4 811.3V809.2Q1120.7 809.9 1121.9 810.3Q1123.1 810.6 1124.3 810.6Q1126.1 810.6 1127 809.9Q1128 809.2 1128 807.9Q1128 806.8 1127.3 806.2Q1126.6 805.5 1125 805.2L1123.8 805Q1121.5 804.5 1120.4 803.5Q1119.4 802.5 1119.4 800.8Q1119.4 798.8 1120.8 797.6Q1122.2 796.4 1124.8 796.4Q1125.8 796.4 1127 796.6Q1128.1 796.8 1129.2 797.2ZM1138.5 806.2Q1136.2 806.2 1135.4 806.8Q1134.5 807.3 1134.5 808.5Q1134.5 809.5 1135.1 810.1Q1135.8 810.7 1136.9 810.7Q1138.5 810.7 1139.5 809.6Q1140.4 808.5 1140.4 806.6V806.2ZM1142.3 805.4V812H1140.4V810.3Q1139.8 811.3 1138.8 811.8Q1137.8 812.3 1136.4 812.3Q1134.7 812.3 1133.6 811.3Q1132.6 810.3 1132.6 808.7Q1132.6 806.7 1133.9 805.7Q1135.2 804.8 1137.8 804.8H1140.4V804.6Q1140.4 803.3 1139.5 802.6Q1138.7 801.8 1137.1 801.8Q1136.2 801.8 1135.2 802.1Q1134.3 802.3 1133.4 802.8V801Q1134.5 800.6 1135.4 800.4Q1136.4 800.2 1137.3 800.2Q1139.8 800.2 1141.1 801.5Q1142.3 802.8 1142.3 805.4ZM1146 807.5V800.5H1147.9V807.4Q1147.9 809 1148.5 809.8Q1149.1 810.7 1150.4 810.7Q1151.9 810.7 1152.8 809.7Q1153.7 808.7 1153.7 807V800.5H1155.6V812H1153.7V810.2Q1153 811.3 1152.1 811.8Q1151.2 812.3 1150 812.3Q1148 812.3 1147 811.1Q1146 809.8 1146 807.5ZM1150.7 800.2ZM1166.1 802.3Q1165.8 802.1 1165.4 802Q1165.1 801.9 1164.6 801.9Q1163 801.9 1162.2 803Q1161.3 804 1161.3 806V812H1159.4V800.5H1161.3V802.3Q1161.9 801.3 1162.9 800.7Q1163.8 800.2 1165.2 800.2Q1165.4 800.2 1165.6 800.3Q1165.8 800.3 1166.1 800.3ZM1173.3 806.2Q1171.1 806.2 1170.2 806.8Q1169.3 807.3 1169.3 808.5Q1169.3 809.5 1170 810.1Q1170.6 810.7 1171.8 810.7Q1173.3 810.7 1174.3 809.6Q1175.2 808.5 1175.2 806.6V806.2ZM1177.1 805.4V812H1175.2V810.3Q1174.6 811.3 1173.6 811.8Q1172.6 812.3 1171.2 812.3Q1169.5 812.3 1168.4 811.3Q1167.4 810.3 1167.4 808.7Q1167.4 806.7 1168.7 805.7Q1170 804.8 1172.6 804.8H1175.2V804.6Q1175.2 803.3 1174.4 802.6Q1173.5 801.8 1172 801.8Q1171 801.8 1170 802.1Q1169.1 802.3 1168.2 802.8V801Q1169.3 800.6 1170.3 800.4Q1171.2 800.2 1172.2 800.2Q1174.6 800.2 1175.9 801.5Q1177.1 802.8 1177.1 805.4ZM1189.2 806.3Q1189.2 804.2 1188.4 803Q1187.5 801.8 1186 801.8Q1184.5 801.8 1183.7 803Q1182.8 804.2 1182.8 806.3Q1182.8 808.3 1183.7 809.5Q1184.5 810.7 1186 810.7Q1187.5 810.7 1188.4 809.5Q1189.2 808.3 1189.2 806.3ZM1182.8 802.3Q1183.4 801.2 1184.3 800.7Q1185.2 800.2 1186.5 800.2Q1188.6 800.2 1189.9 801.9Q1191.2 803.6 1191.2 806.3Q1191.2 809 1189.9 810.6Q1188.6 812.3 1186.5 812.3Q1185.2 812.3 1184.3 811.8Q1183.4 811.3 1182.8 810.3V812H1180.9V796H1182.8ZM1203.9 805.1V812H1202V805.1Q1202 803.5 1201.3 802.7Q1200.7 801.9 1199.4 801.9Q1197.9 801.9 1197 802.9Q1196.1 803.8 1196.1 805.5V812H1194.2V796H1196.1V802.3Q1196.8 801.3 1197.7 800.8Q1198.7 800.2 1199.9 800.2Q1201.8 800.2 1202.9 801.5Q1203.9 802.7 1203.9 805.1ZM1214.4 796.7H1217.5L1221.4 807.1L1225.3 796.7H1228.4V812H1226.4V798.6L1222.4 809.1H1220.3L1216.4 798.6V812H1214.4ZM1232.2 807.5V800.5H1234.1V807.4Q1234.1 809 1234.8 809.8Q1235.4 810.7 1236.7 810.7Q1238.2 810.7 1239.1 809.7Q1240 808.7 1240 807V800.5H1241.8V812H1240V810.2Q1239.3 811.3 1238.4 811.8Q1237.5 812.3 1236.3 812.3Q1234.3 812.3 1233.3 811.1Q1232.2 809.8 1232.2 807.5ZM1237 800.2ZM1245.7 796H1247.6V805.5L1253.2 800.5H1255.6L1249.5 805.9L1255.9 812H1253.4L1247.6 806.4V812H1245.7ZM1267.4 805.1V812H1265.6V805.1Q1265.6 803.5 1264.9 802.7Q1264.3 801.9 1263 801.9Q1261.5 801.9 1260.6 802.9Q1259.7 803.8 1259.7 805.5V812H1257.8V796H1259.7V802.3Q1260.4 801.3 1261.3 800.8Q1262.2 800.2 1263.4 800.2Q1265.4 800.2 1266.4 801.5Q1267.4 802.7 1267.4 805.1ZM1281 805.8V806.7H1272.4Q1272.5 808.7 1273.5 809.7Q1274.6 810.7 1276.5 810.7Q1277.5 810.7 1278.6 810.4Q1279.6 810.2 1280.6 809.6V811.4Q1279.6 811.8 1278.5 812.1Q1277.4 812.3 1276.3 812.3Q1273.6 812.3 1272 810.7Q1270.4 809.1 1270.4 806.4Q1270.4 803.6 1271.9 801.9Q1273.4 800.2 1276 800.2Q1278.3 800.2 1279.7 801.7Q1281 803.2 1281 805.8ZM1279.1 805.2Q1279.1 803.7 1278.3 802.8Q1277.4 801.8 1276 801.8Q1274.5 801.8 1273.5 802.7Q1272.6 803.6 1272.4 805.2ZM1284.1 796H1285.9V805.5L1291.6 800.5H1294L1287.9 805.9L1294.2 812H1291.8L1285.9 806.4V812H1284.1ZM1301.5 806.2Q1299.2 806.2 1298.3 806.8Q1297.5 807.3 1297.5 808.5Q1297.5 809.5 1298.1 810.1Q1298.8 810.7 1299.9 810.7Q1301.5 810.7 1302.4 809.6Q1303.4 808.5 1303.4 806.6V806.2ZM1305.3 805.4V812H1303.4V810.3Q1302.7 811.3 1301.8 811.8Q1300.8 812.3 1299.4 812.3Q1297.6 812.3 1296.6 811.3Q1295.6 810.3 1295.6 808.7Q1295.6 806.7 1296.9 805.7Q1298.2 804.8 1300.7 804.8H1303.4V804.6Q1303.4 803.3 1302.5 802.6Q1301.7 801.8 1300.1 801.8Q1299.1 801.8 1298.2 802.1Q1297.3 802.3 1296.4 802.8V801Q1297.4 800.6 1298.4 800.4Q1299.4 800.2 1300.3 800.2Q1302.8 800.2 1304 801.5Q1305.3 802.8 1305.3 805.4ZM1315.8 802.3Q1315.5 802.1 1315.1 802Q1314.7 801.9 1314.3 801.9Q1312.7 801.9 1311.8 803Q1311 804 1311 806V812H1309.1V800.5H1311V802.3Q1311.6 801.3 1312.5 800.7Q1313.5 800.2 1314.8 800.2Q1315 800.2 1315.3 800.3Q1315.5 800.3 1315.8 800.3Z" fill="#F5FAFF" stroke="#101B35" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke" opacity=".92"/><path d="M1336.2 796V817H1334.5V796Z" fill="#C9D6E8" stroke="#101B35" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke" opacity=".8"/><g class="fw"><path d="M1355.8 800.5H1357.7L1360 809.5L1362.4 800.5H1364.6L1366.9 809.5L1369.3 800.5H1371.2L1368.2 812H1365.9L1363.5 802.6L1361 812H1358.8ZM1372.9 800.5H1374.8L1377.2 809.5L1379.5 800.5H1381.8L1384.1 809.5L1386.5 800.5H1388.4L1385.3 812H1383.1L1380.7 802.6L1378.2 812H1375.9ZM1390.1 800.5H1392L1394.4 809.5L1396.7 800.5H1398.9L1401.3 809.5L1403.6 800.5H1405.5L1402.5 812H1400.3L1397.8 802.6L1395.3 812H1393.1ZM1408.7 809.4H1410.8V812H1408.7ZM1423.3 806.3Q1423.3 804.2 1422.5 803Q1421.6 801.8 1420.1 801.8Q1418.6 801.8 1417.7 803Q1416.9 804.2 1416.9 806.3Q1416.9 808.3 1417.7 809.5Q1418.6 810.7 1420.1 810.7Q1421.6 810.7 1422.5 809.5Q1423.3 808.3 1423.3 806.3ZM1416.9 802.3Q1417.5 801.2 1418.4 800.7Q1419.3 800.2 1420.6 800.2Q1422.7 800.2 1424 801.9Q1425.3 803.6 1425.3 806.3Q1425.3 809 1424 810.6Q1422.7 812.3 1420.6 812.3Q1419.3 812.3 1418.4 811.8Q1417.5 811.3 1416.9 810.3V812H1415V796H1416.9ZM1428.4 796H1430.3V812H1428.4ZM1438.7 801.8Q1437.2 801.8 1436.3 803Q1435.4 804.2 1435.4 806.3Q1435.4 808.3 1436.3 809.5Q1437.2 810.7 1438.7 810.7Q1440.2 810.7 1441.1 809.5Q1441.9 808.3 1441.9 806.3Q1441.9 804.2 1441.1 803Q1440.2 801.8 1438.7 801.8ZM1438.7 800.2Q1441.1 800.2 1442.5 801.8Q1443.9 803.4 1443.9 806.3Q1443.9 809.1 1442.5 810.7Q1441.1 812.3 1438.7 812.3Q1436.2 812.3 1434.8 810.7Q1433.4 809.1 1433.4 806.3Q1433.4 803.4 1434.8 801.8Q1436.2 800.2 1438.7 800.2ZM1454.6 806.1Q1454.6 804.1 1453.8 802.9Q1452.9 801.8 1451.4 801.8Q1449.9 801.8 1449.1 802.9Q1448.2 804.1 1448.2 806.1Q1448.2 808.2 1449.1 809.3Q1449.9 810.4 1451.4 810.4Q1452.9 810.4 1453.8 809.3Q1454.6 808.2 1454.6 806.1ZM1456.5 810.6Q1456.5 813.5 1455.2 814.9Q1453.9 816.4 1451.2 816.4Q1450.2 816.4 1449.4 816.2Q1448.5 816.1 1447.6 815.8V813.9Q1448.5 814.4 1449.3 814.6Q1450.1 814.8 1450.9 814.8Q1452.8 814.8 1453.7 813.8Q1454.6 812.9 1454.6 810.9V810Q1454 811 1453.1 811.5Q1452.2 812 1451 812Q1448.8 812 1447.5 810.4Q1446.3 808.8 1446.3 806.1Q1446.3 803.5 1447.5 801.8Q1448.8 800.2 1451 800.2Q1452.2 800.2 1453.1 800.7Q1454 801.2 1454.6 802.3V800.5H1456.5ZM1467.7 800.9V802.6Q1466.9 802.2 1466.1 802Q1465.2 801.8 1464.3 801.8Q1462.9 801.8 1462.2 802.2Q1461.5 802.7 1461.5 803.5Q1461.5 804.2 1462 804.6Q1462.5 804.9 1464 805.3L1464.6 805.4Q1466.7 805.9 1467.5 806.6Q1468.3 807.4 1468.3 808.8Q1468.3 810.4 1467.1 811.4Q1465.8 812.3 1463.6 812.3Q1462.7 812.3 1461.7 812.1Q1460.7 811.9 1459.6 811.6V809.6Q1460.6 810.2 1461.6 810.4Q1462.6 810.7 1463.6 810.7Q1465 810.7 1465.7 810.3Q1466.4 809.8 1466.4 809Q1466.4 808.2 1465.9 807.8Q1465.4 807.4 1463.6 807L1463 806.9Q1461.2 806.5 1460.4 805.7Q1459.6 805 1459.6 803.6Q1459.6 802 1460.8 801.1Q1461.9 800.2 1464.1 800.2Q1465.1 800.2 1466 800.4Q1466.9 800.5 1467.7 800.9ZM1476.6 806.2Q1474.3 806.2 1473.4 806.8Q1472.5 807.3 1472.5 808.5Q1472.5 809.5 1473.2 810.1Q1473.8 810.7 1475 810.7Q1476.5 810.7 1477.5 809.6Q1478.4 808.5 1478.4 806.6V806.2ZM1480.3 805.4V812H1478.4V810.3Q1477.8 811.3 1476.8 811.8Q1475.9 812.3 1474.5 812.3Q1472.7 812.3 1471.7 811.3Q1470.6 810.3 1470.6 808.7Q1470.6 806.7 1471.9 805.7Q1473.2 804.8 1475.8 804.8H1478.4V804.6Q1478.4 803.3 1477.6 802.6Q1476.7 801.8 1475.2 801.8Q1474.2 801.8 1473.3 802.1Q1472.3 802.3 1471.5 802.8V801Q1472.5 800.6 1473.5 800.4Q1474.5 800.2 1475.4 800.2Q1477.9 800.2 1479.1 801.5Q1480.3 802.8 1480.3 805.4ZM1489.4 806.2Q1487.1 806.2 1486.3 806.8Q1485.4 807.3 1485.4 808.5Q1485.4 809.5 1486 810.1Q1486.7 810.7 1487.8 810.7Q1489.4 810.7 1490.4 809.6Q1491.3 808.5 1491.3 806.6V806.2ZM1493.2 805.4V812H1491.3V810.3Q1490.7 811.3 1489.7 811.8Q1488.7 812.3 1487.3 812.3Q1485.6 812.3 1484.5 811.3Q1483.5 810.3 1483.5 808.7Q1483.5 806.7 1484.8 805.7Q1486.1 804.8 1488.7 804.8H1491.3V804.6Q1491.3 803.3 1490.5 802.6Q1489.6 801.8 1488.1 801.8Q1487.1 801.8 1486.1 802.1Q1485.2 802.3 1484.3 802.8V801Q1485.4 800.6 1486.3 800.4Q1487.3 800.2 1488.2 800.2Q1490.7 800.2 1492 801.5Q1493.2 802.8 1493.2 805.4ZM1501.9 813.1Q1501.1 815.1 1500.3 815.7Q1499.5 816.4 1498.3 816.4H1496.8V814.8H1497.9Q1498.7 814.8 1499.1 814.4Q1499.5 814.1 1500 812.7L1500.4 811.8L1495.7 800.5H1497.7L1501.3 809.5L1504.9 800.5H1506.9ZM1516.8 800.9V802.6Q1516 802.2 1515.2 802Q1514.3 801.8 1513.4 801.8Q1512 801.8 1511.3 802.2Q1510.6 802.7 1510.6 803.5Q1510.6 804.2 1511.1 804.6Q1511.6 804.9 1513.1 805.3L1513.7 805.4Q1515.8 805.9 1516.6 806.6Q1517.4 807.4 1517.4 808.8Q1517.4 810.4 1516.2 811.4Q1514.9 812.3 1512.7 812.3Q1511.8 812.3 1510.8 812.1Q1509.8 811.9 1508.7 811.6V809.6Q1509.7 810.2 1510.7 810.4Q1511.7 810.7 1512.7 810.7Q1514.1 810.7 1514.8 810.3Q1515.5 809.8 1515.5 809Q1515.5 808.2 1515 807.8Q1514.5 807.4 1512.7 807L1512.1 806.9Q1510.3 806.5 1509.5 805.7Q1508.8 805 1508.8 803.6Q1508.8 802 1509.9 801.1Q1511.1 800.2 1513.2 800.2Q1514.2 800.2 1515.1 800.4Q1516.1 800.5 1516.8 800.9ZM1520.7 809.4H1522.9V812H1520.7ZM1535.4 801V802.7Q1534.6 802.3 1533.8 802.1Q1533 801.8 1532.2 801.8Q1530.3 801.8 1529.3 803Q1528.3 804.2 1528.3 806.3Q1528.3 808.4 1529.3 809.5Q1530.3 810.7 1532.2 810.7Q1533 810.7 1533.8 810.5Q1534.6 810.3 1535.4 809.8V811.6Q1534.6 811.9 1533.8 812.1Q1532.9 812.3 1532 812.3Q1529.4 812.3 1527.8 810.7Q1526.3 809 1526.3 806.3Q1526.3 803.5 1527.9 801.8Q1529.4 800.2 1532.1 800.2Q1533 800.2 1533.8 800.4Q1534.6 800.6 1535.4 801ZM1543.1 801.8Q1541.6 801.8 1540.7 803Q1539.8 804.2 1539.8 806.3Q1539.8 808.3 1540.7 809.5Q1541.6 810.7 1543.1 810.7Q1544.6 810.7 1545.5 809.5Q1546.4 808.3 1546.4 806.3Q1546.4 804.2 1545.5 803Q1544.6 801.8 1543.1 801.8ZM1543.1 800.2Q1545.6 800.2 1547 801.8Q1548.4 803.4 1548.4 806.3Q1548.4 809.1 1547 810.7Q1545.6 812.3 1543.1 812.3Q1540.7 812.3 1539.3 810.7Q1537.9 809.1 1537.9 806.3Q1537.9 803.4 1539.3 801.8Q1540.7 800.2 1543.1 800.2ZM1560.5 802.7Q1561.2 801.4 1562.2 800.8Q1563.1 800.2 1564.5 800.2Q1566.3 800.2 1567.2 801.5Q1568.2 802.8 1568.2 805.1V812H1566.3V805.1Q1566.3 803.5 1565.7 802.7Q1565.1 801.9 1564 801.9Q1562.5 801.9 1561.6 802.9Q1560.8 803.8 1560.8 805.5V812H1558.9V805.1Q1558.9 803.5 1558.3 802.7Q1557.7 801.9 1556.5 801.9Q1555 801.9 1554.2 802.9Q1553.3 803.8 1553.3 805.5V812H1551.5V800.5H1553.3V802.3Q1554 801.2 1554.9 800.7Q1555.8 800.2 1557 800.2Q1558.3 800.2 1559.2 800.9Q1560 801.5 1560.5 802.7Z" fill="#A8DFFF" stroke="#101B35" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke"/></g><g class="fh"><path d="M1065.6 814.0C1048.6 802.0 1056.6 792.0 1065.6 799.0C1074.6 792.0 1082.6 802.0 1065.6 814.0Z" fill="#D62839" stroke="#101B35" stroke-width="2.5" paint-order="stroke"/></g></g></g>'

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
    `.pu{animation:pu 5s ease-in-out infinite}` +
    `@keyframes fl{from{transform:translateY(0)}to{transform:translateY(-5px)}}.fl{animation:fl 5s ease-in-out infinite alternate}@keyframes fg{0%,100%{opacity:.82}50%{opacity:1}}.fg{animation:fg 4s ease-in-out infinite}@keyframes fh{0%,40%,100%{transform:scale(1)}12%{transform:scale(1.3)}24%{transform:scale(1.08)}30%{transform:scale(1.22)}}.fh{transform-box:fill-box;transform-origin:center;animation:fh 1.8s ease-in-out infinite}@keyframes fw{0%,100%{opacity:.7}50%{opacity:1}}.fw{animation:fw 3s ease-in-out -1s infinite}`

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
