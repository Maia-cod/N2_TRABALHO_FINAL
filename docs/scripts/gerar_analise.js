/*
 * Gera a base simulada, as medidas estatisticas e os graficos do trabalho de AED.
 * Uso: node docs/scripts/gerar_analise.js
 *
 * Base: Sistema de Gestao de Biblioteca (Java + JPA/Hibernate + MySQL),
 * monitorado em 40 registros de 20 dias uteis (dois turnos por dia).
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DIR_DADOS = path.join(ROOT, "dados");
const DIR_IMG = path.join(ROOT, "img");
fs.mkdirSync(DIR_DADOS, { recursive: true });
fs.mkdirSync(DIR_IMG, { recursive: true });

/* ---------- gerador pseudoaleatorio com semente (reproduzivel) ---------- */
let seed = 20261213;
function rnd() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}
function normal() {
  let u = 0;
  let v = 0;
  while (u === 0) u = rnd();
  while (v === 0) v = rnd();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
function clamp(x, lo, hi) {
  return Math.min(hi, Math.max(lo, x));
}

/* ---------- datas uteis ---------- */
function diasUteis(inicio, quantidade) {
  const dias = [];
  const d = new Date(inicio + "T12:00:00");
  while (dias.length < quantidade) {
    const dow = d.getDay();
    if (dow !== 0 && dow !== 6) {
      dias.push(d.toISOString().slice(0, 10));
    }
    d.setDate(d.getDate() + 1);
  }
  return dias;
}
const dias = diasUteis("2026-10-05", 20); // 05/10 a 30/10/2026

/* ---------- turnos ---------- */
const turnos = [];
for (let i = 0; i < 14; i++) turnos.push("Manhã");
for (let i = 0; i < 13; i++) turnos.push("Tarde");
for (let i = 0; i < 13; i++) turnos.push("Noite");
// embaralha de forma deterministica
for (let i = turnos.length - 1; i > 0; i--) {
  const j = Math.floor(rnd() * (i + 1));
  [turnos[i], turnos[j]] = [turnos[j], turnos[i]];
}

const basePorTurno = { "Manhã": 82, "Tarde": 60, "Noite": 34 };
const sdPorTurno = { "Manhã": 16, "Tarde": 13, "Noite": 9 };

/* ---------- registros ---------- */
const registros = [];
for (let i = 0; i < 40; i++) {
  const turno = turnos[i];
  const usuarios = clamp(
    Math.round(basePorTurno[turno] + sdPorTurno[turno] * normal()),
    12,
    120
  );
  const requisicoes = Math.max(
    20,
    Math.round(usuarios * 2.6 + 10 * normal())
  );
  const tempo = Math.round(
    clamp(115 + 4.05 * usuarios + 72 * normal(), 130, 900)
  );
  const cpu = +clamp(8 + 0.63 * usuarios + 4 * normal(), 12, 99).toFixed(1);
  const erros = Math.max(0, Math.round((usuarios - 72) / 9 + 0.9 * normal()));
  registros.push({
    id: i + 1,
    data: dias[Math.floor(i / 2)],
    turno,
    usuarios_simultaneos: usuarios,
    requisicoes_por_minuto: requisicoes,
    tempo_resposta_ms: tempo,
    uso_cpu_percent: cpu,
    erros_5xx: erros,
  });
}

/* ---------- estatistica ---------- */
function soma(arr) {
  return arr.reduce((a, b) => a + b, 0);
}
function media(arr) {
  return soma(arr) / arr.length;
}
function mediana(arr) {
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
function variancia(arr) {
  const m = media(arr);
  return soma(arr.map((x) => (x - m) ** 2)) / (arr.length - 1);
}
function desvioPadrao(arr) {
  return Math.sqrt(variancia(arr));
}
function quartil(arr, p) {
  // interpolacao linear (metodo de Tukey/estatistico usual em planilhas)
  const s = [...arr].sort((a, b) => a - b);
  const pos = (s.length - 1) * p;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return s[lo] + (s[hi] - s[lo]) * (pos - lo);
}
function pearson(x, y) {
  const mx = media(x);
  const my = media(y);
  let num = 0;
  let dx = 0;
  let dy = 0;
  for (let i = 0; i < x.length; i++) {
    num += (x[i] - mx) * (y[i] - my);
    dx += (x[i] - mx) ** 2;
    dy += (y[i] - my) ** 2;
  }
  return num / Math.sqrt(dx * dy);
}
function regressao(x, y) {
  const mx = media(x);
  const my = media(y);
  let num = 0;
  let den = 0;
  for (let i = 0; i < x.length; i++) {
    num += (x[i] - mx) * (y[i] - my);
    den += (x[i] - mx) ** 2;
  }
  const b = num / den;
  return { a: my - b * mx, b };
}

const usuarios = registros.map((r) => r.usuarios_simultaneos);
const tempo = registros.map((r) => r.tempo_resposta_ms);
const cpu = registros.map((r) => r.uso_cpu_percent);
const reqs = registros.map((r) => r.requisicoes_por_minuto);

function resumo(arr, casas = 2) {
  const m = media(arr);
  const sd = desvioPadrao(arr);
  return {
    n: arr.length,
    media: +m.toFixed(casas),
    mediana: +mediana(arr).toFixed(casas),
    minimo: Math.min(...arr),
    maximo: Math.max(...arr),
    desvioPadrao: +sd.toFixed(casas),
    variancia: +variancia(arr).toFixed(casas),
    coefVariacao: +((sd / m) * 100).toFixed(1),
    q1: +quartil(arr, 0.25).toFixed(casas),
    q3: +quartil(arr, 0.75).toFixed(casas),
  };
}

const resTempo = resumo(tempo);
const resUsuarios = resumo(usuarios);
const rTempoUsuarios = pearson(usuarios, tempo);
const regTempoUsuarios = regressao(usuarios, tempo);
const rTempoCpu = pearson(cpu, tempo);
const regTempoCpu = regressao(cpu, tempo);

const porTurno = {};
for (const t of ["Manhã", "Tarde", "Noite"]) {
  const g = registros.filter((r) => r.turno === t);
  porTurno[t] = {
    n: g.length,
    tempo: resumo(g.map((r) => r.tempo_resposta_ms)),
    usuarios: resumo(g.map((r) => r.usuarios_simultaneos)),
    errosTotal: soma(g.map((r) => r.erros_5xx)),
    cpuMedia: +media(g.map((r) => r.uso_cpu_percent)).toFixed(1),
  };
}

const acimaDe800 = registros.filter((r) => r.tempo_resposta_ms > 600).length;
const totalErros = soma(registros.map((r) => r.erros_5xx));

/* ---------- CSV ---------- */
const colunas = [
  "id",
  "data",
  "turno",
  "usuarios_simultaneos",
  "requisicoes_por_minuto",
  "tempo_resposta_ms",
  "uso_cpu_percent",
  "erros_5xx",
];
const csv = [
  colunas.join(","),
  ...registros.map((r) => colunas.map((c) => r[c]).join(",")),
].join("\n");
fs.writeFileSync(path.join(DIR_DADOS, "aed_dataset.csv"), csv + "\n", "utf8");

/* ---------- helpers de desenho ---------- */
const W = 820;
const H = 520;
const M = { top: 62, right: 44, bottom: 82, left: 82 };
const PW = W - M.left - M.right;
const PH = H - M.top - M.bottom;
const COR = { barra: "#2f6db3", linha: "#c0392b", mediana: "#1e8449", grade: "#e6e6e6", eixo: "#444" };

function fmt(n, casas = 0) {
  return n.toLocaleString("pt-BR", {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  });
}
function svg(inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Segoe UI, Arial, sans-serif">
<rect width="${W}" height="${H}" fill="#ffffff"/>
${inner}
</svg>`;
}
function texto(x, y, s, opt = {}) {
  const {
    size = 14,
    anchor = "start",
    fill = "#222",
    weight = "normal",
    rotate = 0,
  } = opt;
  const tr = rotate ? ` transform="rotate(${rotate} ${x} ${y})"` : "";
  return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${fill}" font-weight="${weight}"${tr}>${s}</text>`;
}
function linear(dominio, faixa) {
  const [d0, d1] = dominio;
  const [r0, r1] = faixa;
  return (v) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);
}

/* ---------- grafico 1: histograma do tempo de resposta ---------- */
function graficoHistograma() {
  const bin = 50;
  const min = Math.floor(Math.min(...tempo) / bin) * bin;
  const max = Math.ceil(Math.max(...tempo) / bin) * bin;
  const bins = [];
  for (let v = min; v < max; v += bin) bins.push({ ini: v, fim: v + bin, qtd: 0 });
  for (const t of tempo) {
    const i = Math.min(bins.length - 1, Math.floor((t - min) / bin));
    bins[i].qtd++;
  }
  const maxQtd = Math.max(...bins.map((b) => b.qtd));
  const topo = Math.ceil(maxQtd / 2) * 2 || 2;
  const x = linear([min, max], [M.left, M.left + PW]);
  const y = linear([0, topo], [M.top + PH, M.top]);
  let g = "";
  // grade horizontal + rotulos Y
  for (let v = 0; v <= topo; v += Math.max(1, topo / 4)) {
    const vv = Math.round(v);
    g += `<line x1="${M.left}" y1="${y(vv)}" x2="${M.left + PW}" y2="${y(vv)}" stroke="${COR.grade}"/>`;
    g += texto(M.left - 12, y(vv) + 5, String(vv), { anchor: "end", size: 13, fill: "#555" });
  }
  // barras
  const larg = x(min + bin) - x(min);
  for (const b of bins) {
    if (!b.qtd) continue;
    const px = x(b.ini);
    const py = y(b.qtd);
    g += `<rect x="${px + 1.5}" y="${py}" width="${larg - 3}" height="${M.top + PH - py}" fill="${COR.barra}" fill-opacity="0.88" stroke="#fff" stroke-width="1"/>`;
    g += texto(px + larg / 2, py - 7, String(b.qtd), { anchor: "middle", size: 12, fill: "#333", weight: "600" });
  }
  // eixos
  g += `<line x1="${M.left}" y1="${M.top + PH}" x2="${M.left + PW}" y2="${M.top + PH}" stroke="${COR.eixo}" stroke-width="1.5"/>`;
  g += `<line x1="${M.left}" y1="${M.top}" x2="${M.left}" y2="${M.top + PH}" stroke="${COR.eixo}" stroke-width="1.5"/>`;
  // rotulos X
  for (let v = min; v <= max; v += bin) {
    g += texto(x(v), M.top + PH + 24, String(v), { anchor: "middle", size: 12, fill: "#555" });
    g += `<line x1="${x(v)}" y1="${M.top + PH}" x2="${x(v)}" y2="${M.top + PH + 6}" stroke="${COR.eixo}"/>`;
  }
  // linhas de media e mediana
  const mx = x(resTempo.media);
  const mdx = x(resTempo.mediana);
  g += `<line x1="${mx}" y1="${M.top + 6}" x2="${mx}" y2="${M.top + PH}" stroke="${COR.linha}" stroke-width="2.2" stroke-dasharray="7 5"/>`;
  g += `<line x1="${mdx}" y1="${M.top + 6}" x2="${mdx}" y2="${M.top + PH}" stroke="${COR.mediana}" stroke-width="2.2" stroke-dasharray="2 4"/>`;
  g += texto(mx + 8, M.top + 18, `média ${fmt(resTempo.media, 1)} ms`, { size: 13, fill: COR.linha, weight: "600" });
  g += texto(mdx - 8, M.top + 38, `mediana ${fmt(resTempo.mediana, 0)} ms`, { anchor: "end", size: 13, fill: COR.mediana, weight: "600" });
  // titulos
  g += texto(W / 2, 30, "Tempo de resposta do sistema (40 medições)", { anchor: "middle", size: 17, weight: "700" });
  g += texto(W / 2, H - 26, "Tempo de resposta (ms)", { anchor: "middle", size: 14, weight: "600" });
  g += texto(24, M.top + PH / 2, "Número de medições", { anchor: "middle", size: 14, weight: "600", rotate: -90 });
  fs.writeFileSync(path.join(DIR_IMG, "grafico_histograma.svg"), svg(g), "utf8");
  return bins;
}

/* ---------- grafico 2: boxplot do tempo por turno ---------- */
function graficoBoxplot() {
  const turnosOrd = ["Manhã", "Tarde", "Noite"];
  const dados = {};
  for (const t of turnosOrd) {
    const vals = registros.filter((r) => r.turno === t).map((r) => r.tempo_resposta_ms);
    const q1 = quartil(vals, 0.25);
    const q3 = quartil(vals, 0.75);
    const iqr = q3 - q1;
    const dentro = vals.filter((v) => v >= q1 - 1.5 * iqr && v <= q3 + 1.5 * iqr);
    dados[t] = {
      vals,
      q1,
      q3,
      med: mediana(vals),
      min: Math.min(...dentro),
      max: Math.max(...dentro),
      fora: vals.filter((v) => v < q1 - 1.5 * iqr || v > q3 + 1.5 * iqr),
    };
  }
  const todos = tempo;
  const inf = Math.floor(Math.min(...todos) / 50) * 50;
  const sup = Math.ceil(Math.max(...todos) / 50) * 50;
  const y = linear([inf, sup], [M.top + PH, M.top]);
  const passo = (sup - inf) / 6;
  let g = "";
  for (let v = inf; v <= sup + 0.001; v += passo) {
    const vv = Math.round(v);
    g += `<line x1="${M.left}" y1="${y(vv)}" x2="${M.left + PW}" y2="${y(vv)}" stroke="${COR.grade}"/>`;
    g += texto(M.left - 12, y(vv) + 5, String(vv), { anchor: "end", size: 13, fill: "#555" });
  }
  const larg = PW / turnosOrd.length;
  turnosOrd.forEach((t, i) => {
    const d = dados[t];
    const cx = M.left + larg * (i + 0.5);
    const caixa = 92;
    g += `<line x1="${cx}" y1="${y(d.max)}" x2="${cx}" y2="${y(d.q3)}" stroke="#555" stroke-width="1.6"/>`;
    g += `<line x1="${cx}" y1="${y(d.q1)}" x2="${cx}" y2="${y(d.min)}" stroke="#555" stroke-width="1.6"/>`;
    g += `<line x1="${cx - 26}" y1="${y(d.max)}" x2="${cx + 26}" y2="${y(d.max)}" stroke="#555" stroke-width="1.6"/>`;
    g += `<line x1="${cx - 26}" y1="${y(d.min)}" x2="${cx + 26}" y2="${y(d.min)}" stroke="#555" stroke-width="1.6"/>`;
    g += `<rect x="${cx - caixa / 2}" y="${y(d.q3)}" width="${caixa}" height="${y(d.q1) - y(d.q3)}" fill="${COR.barra}" fill-opacity="0.75" stroke="#1f4e82" stroke-width="1.4"/>`;
    g += `<line x1="${cx - caixa / 2}" y1="${y(d.med)}" x2="${cx + caixa / 2}" y2="${y(d.med)}" stroke="#fff" stroke-width="3.5"/>`;
    for (const o of d.fora) {
      g += `<circle cx="${cx}" cy="${y(o)}" r="4" fill="#fff" stroke="${COR.linha}" stroke-width="1.6"/>`;
    }
    g += texto(cx, y(d.med) - 9, fmt(d.med, 0), { anchor: "middle", size: 12, fill: "#123", weight: "700" });
    g += texto(cx, M.top + PH + 26, t, { anchor: "middle", size: 14, weight: "600" });
    g += texto(cx, M.top + PH + 46, `n = ${d.vals.length}`, { anchor: "middle", size: 12, fill: "#666" });
  });
  g += `<line x1="${M.left}" y1="${M.top + PH}" x2="${M.left + PW}" y2="${M.top + PH}" stroke="${COR.eixo}" stroke-width="1.5"/>`;
  g += `<line x1="${M.left}" y1="${M.top}" x2="${M.left}" y2="${M.top + PH}" stroke="${COR.eixo}" stroke-width="1.5"/>`;
  g += texto(W / 2, 30, "Tempo de resposta por turno", { anchor: "middle", size: 17, weight: "700" });
  g += texto(W / 2, H - 22, "Turno", { anchor: "middle", size: 14, weight: "600" });
  g += texto(24, M.top + PH / 2, "Tempo de resposta (ms)", { anchor: "middle", size: 14, weight: "600", rotate: -90 });
  fs.writeFileSync(path.join(DIR_IMG, "grafico_boxplot.svg"), svg(g), "utf8");
  return dados;
}

/* ---------- grafico 3: dispersao ---------- */
function graficoDispersao() {
  const xMin = 0;
  const xMax = 130;
  const yMin = 0;
  const yMax = Math.ceil(Math.max(...tempo) / 100) * 100;
  const x = linear([xMin, xMax], [M.left, M.left + PW]);
  const y = linear([yMin, yMax], [M.top + PH, M.top]);
  let g = "";
  for (let v = 0; v <= yMax; v += yMax / 6) {
    g += `<line x1="${M.left}" y1="${y(v)}" x2="${M.left + PW}" y2="${y(v)}" stroke="${COR.grade}"/>`;
    g += texto(M.left - 12, y(v) + 5, fmt(v), { anchor: "end", size: 13, fill: "#555" });
  }
  for (let v = 0; v <= xMax; v += 20) {
    g += `<line x1="${x(v)}" y1="${M.top}" x2="${x(v)}" y2="${M.top + PH}" stroke="${COR.grade}" stroke-opacity="0.7"/>`;
    g += texto(x(v), M.top + PH + 24, String(v), { anchor: "middle", size: 12, fill: "#555" });
  }
  // pontos
  for (const r of registros) {
    g += `<circle cx="${x(r.usuarios_simultaneos)}" cy="${y(r.tempo_resposta_ms)}" r="4.6" fill="${COR.barra}" fill-opacity="0.62" stroke="#1f4e82" stroke-width="1"/>`;
  }
  // reta de regressao
  const x1 = 10;
  const x2 = 120;
  const y1 = regTempoUsuarios.a + regTempoUsuarios.b * x1;
  const y2 = regTempoUsuarios.a + regTempoUsuarios.b * x2;
  g += `<line x1="${x(x1)}" y1="${y(y1)}" x2="${x(x2)}" y2="${y(y2)}" stroke="${COR.linha}" stroke-width="2.3"/>`;
  // caixa de anotacao
  const bx = M.left + PW - 246;
  const by = M.top + PH - 86;
  g += `<rect x="${bx}" y="${by}" width="232" height="66" rx="6" fill="#fff" fill-opacity="0.94" stroke="#c9c9c9"/>`;
  g += texto(bx + 12, by + 24, `r = ${fmt(rTempoUsuarios, 3)}  (forte positiva)`, { size: 13, fill: COR.linha, weight: "700" });
  g += texto(bx + 12, by + 46, `tempo ≈ ${fmt(regTempoUsuarios.a, 0)} + ${fmt(regTempoUsuarios.b, 2)} × usuários`, { size: 12, fill: "#333" });
  g += `<line x1="${M.left}" y1="${M.top + PH}" x2="${M.left + PW}" y2="${M.top + PH}" stroke="${COR.eixo}" stroke-width="1.5"/>`;
  g += `<line x1="${M.left}" y1="${M.top}" x2="${M.left}" y2="${M.top + PH}" stroke="${COR.eixo}" stroke-width="1.5"/>`;
  g += texto(W / 2, 30, "Usuários simultâneos × tempo de resposta", { anchor: "middle", size: 17, weight: "700" });
  g += texto(W / 2, H - 26, "Usuários simultâneos", { anchor: "middle", size: 14, weight: "600" });
  g += texto(24, M.top + PH / 2, "Tempo de resposta (ms)", { anchor: "middle", size: 14, weight: "600", rotate: -90 });
  fs.writeFileSync(path.join(DIR_IMG, "grafico_dispersao.svg"), svg(g), "utf8");
}

const bins = graficoHistograma();
const caixas = graficoBoxplot();
graficoDispersao();

/* ---------- resumo em JSON ---------- */
const resultado = {
  geradoEm: new Date().toISOString(),
  n: registros.length,
  periodo: { inicio: dias[0], fim: dias[dias.length - 1] },
  tempo: resTempo,
  usuarios: resUsuarios,
  requisicoes: resumo(reqs),
  cpu: resumo(cpu),
  correlacao_usuarios_tempo: +rTempoUsuarios.toFixed(3),
  r2: +(rTempoUsuarios ** 2).toFixed(3),
  regressao: { a: +regTempoUsuarios.a.toFixed(2), b: +regTempoUsuarios.b.toFixed(3) },
  correlacao_cpu_tempo: +rTempoCpu.toFixed(3),
  porTurno,
  histograma: bins,
  boxplot: Object.fromEntries(
    Object.entries(caixas).map(([k, v]) => [
      k,
      { q1: +v.q1.toFixed(1), mediana: +v.med.toFixed(1), q3: +v.q3.toFixed(1), min: v.min, max: v.max, fora: v.fora },
    ])
  ),
  acimaDe600ms: registros.filter((r) => r.tempo_resposta_ms > 600).length,
  totalErros,
  registros,
};
fs.writeFileSync(
  path.join(DIR_DADOS, "resultados.json"),
  JSON.stringify(resultado, null, 2),
  "utf8"
);

console.log(JSON.stringify({
  n: resultado.n,
  tempo: resTempo,
  usuarios: resUsuarios,
  r: resultado.correlacao_usuarios_tempo,
  r2: resultado.r2,
  regressao: resultado.regressao,
  porTurno: Object.fromEntries(Object.entries(porTurno).map(([k, v]) => [k, v.tempo])),
  totalErros,
}, null, 2));
