/*
 * Gera docs/AED-relatorio.docx a partir da base e dos resultados calculados.
 *
 * Uso:
 *   npm install docx
 *   node docs/scripts/gerar_docx.js "E:\caminho\do\projeto"
 *
 * Requer que docs/scripts/gerar_analise.js ja tenha sido executado (gera
 * docs/dados/resultados.json e os graficos em docs/img).
 */
const fs = require("fs");
const path = require("path");
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  ImageRun,
  PageBreak,
  Footer,
  PageNumber,
  BorderStyle,
  VerticalAlign,
} = require("docx");

const PROJ = process.argv[2] || process.cwd();
const DOCS = path.join(PROJ, "docs");
const res = JSON.parse(fs.readFileSync(path.join(DOCS, "dados", "resultados.json"), "utf8"));

const FONTE = "Arial";
const AZUL = "1F4E82";
const AZUL_CLARO = "DCE6F2";
const CINZA = "595959";

const n1 = (v, d = 2) =>
  Number(v).toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });

/* ---------------- helpers ---------------- */
function p(runsOrText, opt = {}) {
  const {
    align = AlignmentType.JUSTIFIED,
    before = 0,
    after = 80,
    line = 264,
    indent = 0,
    italico = false,
    negrito = false,
    size = 22,
    cor,
    fonte = FONTE,
    sombreado,
    bordaEsquerda,
    keepNext = false,
  } = opt;
  const runs =
    typeof runsOrText === "string"
      ? [
          new TextRun({
            text: runsOrText,
            italics: italico,
            bold: negrito,
            size,
            font: fonte,
            color: cor,
          }),
        ]
      : runsOrText;
  return new Paragraph({
    children: runs,
    alignment: align,
    spacing: { before, after, line },
    indent: indent ? { left: indent } : undefined,
    shading: sombreado ? { type: "clear", fill: sombreado } : undefined,
    border: bordaEsquerda
      ? {
          left: { style: BorderStyle.SINGLE, size: 18, color: bordaEsquerda, space: 10 },
        }
      : undefined,
    keepNext,
  });
}
const r = (text, opt = {}) =>
  new TextRun({
    text,
    bold: opt.bold,
    italics: opt.italics,
    size: opt.size || 22,
    font: opt.fonte || FONTE,
    color: opt.color,
    subScript: opt.sub,
    superScript: opt.sup,
  });

function titulo(texto, nivel = 1) {
  const mapa = {
    1: HeadingLevel.HEADING_1,
    2: HeadingLevel.HEADING_2,
  };
  return new Paragraph({
    heading: mapa[nivel],
    keepNext: true,
    spacing: { before: nivel === 1 ? 260 : 200, after: nivel === 1 ? 120 : 100 },
    children: [
      new TextRun({
        text: texto,
        font: FONTE,
        size: nivel === 1 ? 26 : 22,
        bold: true,
        color: AZUL,
      }),
    ],
  });
}
function lista(texto) {
  return p([r("•  ", { bold: true, color: AZUL }), r(texto)], {
    indent: 400,
    after: 60,
  });
}
function destaque(rotulo, texto) {
  return p(
    [
      r(rotulo + " ", { bold: true, color: AZUL, size: 22 }),
      r(texto, { size: 22 }),
    ],
    { sombreado: "F2F6FB", bordaEsquerda: AZUL, indent: 200, after: 180, line: 280 }
  );
}
function formula(t) {
  return p([r(t, { fonte: "Consolas", size: 20, color: "333333" })], {
    align: AlignmentType.LEFT,
    indent: 320,
    sombreado: "F5F5F5",
    after: 120,
    line: 260,
  });
}

function celula(texto, opt = {}) {
  const { negrito = false, alinhamento = AlignmentType.LEFT, fundo, size = 20 } = opt;
  return new TableCell({
    verticalAlign: VerticalAlign.CENTER,
    shading: fundo ? { type: "clear", fill: fundo } : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    children: [
      new Paragraph({
        alignment: alinhamento,
        spacing: { before: 0, after: 0 },
        children: [
          new TextRun({
            text: texto,
            bold: negrito,
            size,
            font: FONTE,
            color: negrito && fundo ? "FFFFFF" : "1A1A1A",
          }),
        ],
      }),
    ],
  });
}

function tabela(headers, rows, opt = {}) {
  const { larguras, alinhamentos = [], size = 18 } = opt;
  const borda = { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF" };
  const bordas = { top: borda, bottom: borda, left: borda, right: borda };
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    columnWidths: larguras,
    borders: bordas,
    rows: [
      new TableRow({
        tableHeader: true,
        cantSplit: true,
        children: headers.map(
          (h, i) =>
            new TableCell({
              shading: { type: "clear", fill: AZUL },
              verticalAlign: VerticalAlign.CENTER,
              margins: { top: 70, bottom: 70, left: 100, right: 100 },
              children: [
                new Paragraph({
                  alignment: alinhamentos[i] || AlignmentType.LEFT,
                  spacing: { before: 0, after: 0 },
                  children: [
                    new TextRun({ text: h, bold: true, color: "FFFFFF", size, font: FONTE }),
                  ],
                }),
              ],
            })
        ),
      }),
      ...rows.map(
        (linha) =>
          new TableRow({
            cantSplit: true,
            children: linha.map(
              (v, i) =>
                new TableCell({
                  verticalAlign: VerticalAlign.CENTER,
                  margins: { top: 40, bottom: 40, left: 90, right: 90 },
                  children: [
                    new Paragraph({
                      alignment: alinhamentos[i] || AlignmentType.LEFT,
                      spacing: { before: 0, after: 0 },
                      children: [
                        new TextRun({
                          text: String(v),
                          size,
                          font: FONTE,
                          bold: i === 0 && opt.primeiraColunaNegrito,
                        }),
                      ],
                    }),
                  ],
                })
            ),
          })
      ),
    ],
  });
}

function imagem(arquivo, larguraPx, legenda) {
  const dados = fs.readFileSync(path.join(DOCS, "img", arquivo));
  return [
    p(
      [
        new ImageRun({
          type: "png",
          data: dados,
          transformation: { width: larguraPx, height: Math.round((larguraPx * 520) / 820) },
        }),
      ],
      { align: AlignmentType.CENTER, after: 80, keepNext: true }
    ),
    p([r(legenda, { size: 18, italics: true, color: CINZA })], {
      align: AlignmentType.CENTER,
      after: 140,
    }),
  ];
}

/* ---------------- conteudo ---------------- */
const filhos = [];

/* capa */
filhos.push(
  p([r("PONTIFÍCIA UNIVERSIDADE CATÓLICA DE GOIÁS", { bold: true, size: 26 })], {
    align: AlignmentType.CENTER,
    before: 720,
    after: 60,
  }),
  p([r("CURSO SUPERIOR DE TECNOLOGIA EM ANÁLISE E DESENVOLVIMENTO DE SISTEMAS", { size: 22 })], {
    align: AlignmentType.CENTER,
    after: 260,
  }),
  p(
    [
      new ImageRun({
        type: "png",
        data: fs.readFileSync(path.join(DOCS, "img", "logo-puc.png")),
        transformation: { width: 177, height: 103 },
      }),
    ],
    { align: AlignmentType.CENTER, after: 560 }
  ),
  p([r("INTRODUÇÃO À ESTATÍSTICA PARA INTELIGÊNCIA ARTIFICIAL", { bold: true, size: 34, color: AZUL })], {
    align: AlignmentType.CENTER,
    after: 120,
  }),
  p([r("O que os dados dizem sobre um sistema?", { italics: true, size: 26 })], {
    align: AlignmentType.CENTER,
    after: 1300,
  }),
  p([r("ISABELLA BATISTA", { bold: true, size: 28 })], {
    align: AlignmentType.CENTER,
    after: 1600,
  }),
  p([r("Turma: CMP1222/C01", { size: 24 })], { align: AlignmentType.CENTER, after: 80 }),
  p([r("Disciplina: Introdução à Estatística para Inteligência Artificial", { size: 24 })], {
    align: AlignmentType.CENTER,
    after: 80,
  }),
  p([r("Professora: Natália Silva Nascimento Araújo", { size: 24 })], { align: AlignmentType.CENTER, after: 80 }),
  p([r("Goiânia, 01 de dezembro de 2026", { size: 24 })], {
    align: AlignmentType.CENTER,
    after: 0,
  }),
  new Paragraph({ children: [new PageBreak()] })
);

/* 1 introducao */
filhos.push(
  titulo("1. Introdução"),
  p(
    "Este trabalho analisa dados de utilização de um sistema de gestão de biblioteca, desenvolvido em Java com JPA/Hibernate e banco de dados MySQL, cujas funcionalidades são o cadastro de alunos, professores, livros e categorias e o controle de empréstimos e devoluções."
  ),
  p(
    "Para avaliar o comportamento do sistema, foi construída uma base com 40 registros de monitoramento, coletados em 20 dias úteis (05/10/2026 a 30/10/2026), com dois registros por dia em turnos diferentes. Cada registro representa uma medição do sistema em funcionamento: usuários conectados, requisições por minuto, tempo de resposta, uso de CPU e erros HTTP 5xx. Os dados são simulados para fins didáticos e a base completa está no arquivo aed_dataset.csv."
  ),
  p([
    r("A questão central investigada é: ", {}),
    r("“O que os dados nos dizem sobre o funcionamento e a utilização desse sistema?”", {
      bold: true,
    }),
    r(
      " Para responder, o trabalho segue quatro etapas: conhecer os dados, descrevê-los com medidas e gráficos, investigar a relação entre duas variáveis e transformar os resultados em uma recomendação profissional e em uma aplicação de IA."
    ),
  ])
);

/* 2 conhecendo os dados */
filhos.push(
  titulo("2. Conhecendo os dados"),
  titulo("2.1 Descrição da base", 2),
  p(
    "A base possui 40 observações e 8 variáveis, coletadas em turnos de 20 dias úteis (05/10 a 30/10/2026). O uso varia ao longo do dia: a manhã concentra mais alunos, a tarde tem movimento intermediário e a noite é mais tranquila."
  ),
  titulo("2.2 Variáveis e tipos", 2),
  tabela(
    ["Variável", "Tipo", "Classificação", "O que representa"],
    [
      ["id", "Qualitativa nominal", "Identificador", "Número sequencial do registro (1 a 40)"],
      ["data", "Qualitativa ordinal (temporal)", "Temporal", "Dia em que a medição foi feita"],
      ["turno", "Qualitativa nominal", "Categórica", "Manhã, Tarde ou Noite"],
      [
        "usuarios_simultaneos",
        "Quantitativa discreta",
        "Numérica",
        "Usuários conectados ao sistema no momento da medição",
      ],
      [
        "requisicoes_por_minuto",
        "Quantitativa discreta",
        "Numérica",
        "Requisições processadas pelo servidor por minuto",
      ],
      [
        "tempo_resposta_ms",
        "Quantitativa contínua",
        "Numérica",
        "Tempo médio de resposta do sistema, em milissegundos",
      ],
      [
        "uso_cpu_percent",
        "Quantitativa contínua",
        "Numérica",
        "Percentual de uso da CPU do servidor",
      ],
      ["erros_5xx", "Quantitativa discreta", "Numérica", "Erros de servidor registrados na medição"],
    ],
    { size: 18, larguras: [2200, 2200, 1500, 3500] }
  ),
  p([
    r("Pergunta investigada: ", { bold: true }),
    r(
      "o tempo de resposta aumenta quando há mais usuários simultâneos? A escolha se justifica porque o tempo de resposta afeta a experiência do usuário e gera uma decisão prática de infraestrutura — algo comum na rotina de quem desenvolve e mantém sistemas.",
      { italics: true }
    ),
  ])
);

/* 3 analise estatistica */
filhos.push(
  titulo("3. Análise estatística"),
  p(
    "Foram escolhidas duas variáveis quantitativas: tempo de resposta (ms) e número de usuários simultâneos. Como se trata de uma amostra (n = 40), o desvio-padrão foi calculado com denominador n − 1:"
  ),
  p(
    [
      "média = Σx / n",
      "variância = Σ(x − média)² / (n − 1)",
      "desvio-padrão = √variância",
      "coeficiente de variação (CV) = (desvio-padrão / média) × 100",
    ].flatMap((t, i) => [
      ...(i ? [new TextRun({ break: 1 })] : []),
      new TextRun({ text: t, font: "Consolas", size: 20, color: "333333" }),
    ]),
    { align: AlignmentType.LEFT, indent: 320, sombreado: "F5F5F5", after: 100, line: 260 }
  ),
  p([
    r("Exemplo (tempo de resposta): ", { bold: true }),
    r(
      "Σx = 14.842 ms → média = 14.842 / 40 = 371,05 ms; Σ(x − média)² = 446.411,90 → variância = 11.446,46 → desvio-padrão ≈ 107 ms. A mediana é a média do 20º e do 21º valores (362 e 376 ms) = 369 ms.",
      { size: 20 }
    ),
  ], { after: 100 }),

  titulo("3.1 Medidas calculadas", 2),
  tabela(
    ["Medida", "Tempo de resposta (ms)", "Usuários simultâneos"],
    [
      ["Média", n1(res.tempo.media), n1(res.usuarios.media)],
      ["Mediana", n1(res.tempo.mediana), n1(res.usuarios.mediana)],
      ["Mínimo", String(res.tempo.minimo), String(res.usuarios.minimo)],
      ["Máximo", String(res.tempo.maximo), String(res.usuarios.maximo)],
      ["Desvio-padrão", n1(res.tempo.desvioPadrao), n1(res.usuarios.desvioPadrao)],
      [
        "Coeficiente de variação",
        n1(res.tempo.coefVariacao, 1) + "%",
        n1(res.usuarios.coefVariacao, 1) + "%",
      ],
      ["1º quartil (Q1)", n1(res.tempo.q1), n1(res.usuarios.q1)],
      ["3º quartil (Q3)", n1(res.tempo.q3), n1(res.usuarios.q3)],
    ],
    {
      primeirColunaNegrito: true,
      primeiraColunaNegrito: true,
      larguras: [3200, 3200, 3200],
      alinhamentos: [AlignmentType.LEFT, AlignmentType.RIGHT, AlignmentType.RIGHT],
    }
  ),

  titulo("3.2 Interpretação", 2),
  p([
    r("Tempo de resposta. ", { bold: true }),
    r(
      "O tempo médio foi de 371,05 ms e a mediana de 369 ms — valores praticamente iguais, o que indica uma distribuição aproximadamente simétrica. A amplitude, porém, é grande: de 159 ms a 646 ms (487 ms de diferença). O desvio-padrão de 107 ms e o CV de 28,8% confirmam variação alta; a média esconde momentos em que o sistema ficou cerca de 1,7 vez mais lento que o normal."
    ),
  ]),
  p([
    r("Usuários simultâneos. ", { bold: true }),
    r(
      "A média foi de 60,35 usuários e a mediana de 60,5, também próximas. A variação é ainda maior (CV = 38,4%), com mínimo de 19 e máximo de 112: o sistema opera em faixas de carga muito diferentes ao longo do dia, o que precisa ser considerado no dimensionamento do servidor."
    ),
  ]),

  titulo("3.3 Gráfico 1 — Histograma do tempo de resposta", 2),
  ...imagem(
    "grafico_histograma.png",
    360,
    "Figura 1 — Distribuição do tempo de resposta (40 medições), com média e mediana."
  ),
  p(
    "O histograma agrupa os tempos em classes de 50 ms: 31 dos 40 registros (77,5%) estão entre 250 ms e 500 ms, com a classe mais frequente em 300–350 ms (8 registros), e apenas 1 medição passou de 600 ms. A forma é levemente assimétrica à direita: a maioria dos atendimentos é rápida, mas existe uma cauda de registros lentos que puxa a média para cima."
  ),

  titulo("3.4 Gráfico 2 — Boxplot do tempo de resposta por turno", 2),
  ...imagem(
    "grafico_boxplot.png",
    360,
    "Figura 2 — Tempo de resposta por turno (caixa = Q1 a Q3; linha branca = mediana)."
  ),
  p(
    "O boxplot mostra que o turno é determinante: a manhã tem a maior mediana (455,5 ms), a faixa mais alta (Q1–Q3 de 427,5 a 510,3 ms) e o único outlier superior (646 ms); a noite é a mais rápida e estável (mediana 272 ms, sem outliers). Além disso, 21 dos 28 erros 5xx do período ocorreram pela manhã — justamente quando o sistema está mais lento. A tarde fica em situação intermediária (mediana 347 ms, 7 erros)."
  )
);

/* 4 relacao */
filhos.push(
  titulo("4. Relação entre as variáveis"),
  titulo("4.1 Gráfico de dispersão", 2),
  ...imagem(
    "grafico_dispersao.png",
    360,
    "Figura 3 — Dispersão entre usuários simultâneos e tempo de resposta, com reta de regressão."
  ),
  p(
    "O gráfico de dispersão relaciona usuários simultâneos (eixo X) com tempo de resposta (eixo Y). Cada ponto é uma das 40 medições; a reta vermelha é a reta de ajuste linear."
  ),
  p([
    r("Correlação de Pearson: ", { bold: true }),
    r("r = 0,815 → correlação linear forte e positiva.  ", {}),
    r("Coeficiente de determinação: ", { bold: true }),
    r("r² = 0,664 → cerca de 66% da variação do tempo de resposta é explicada pela variação no número de usuários."),
  ]),
  formula("tempo ≈ 144,04 + 3,76 × usuários"),
  p(
    "Na prática, cada usuário simultâneo adicional está associado a um acréscimo de aproximadamente 3,8 ms no tempo médio de resposta. Com 40 usuários, a reta prevê ≈ 294 ms; com 100 usuários, ≈ 520 ms — valor próximo do que foi observado nos registros mais carregados (526 ms e 646 ms com 109 e 112 usuários)."
  ),
  titulo("4.2 Comportamento observado", 2),
  p(
    "Os pontos sobem da esquerda para a direita: quanto mais usuários conectados, maior tende a ser o tempo de resposta. O padrão não é perfeito — um registro com 58 usuários e 159 ms aparece como exceção (cache aquecido ou pouca concorrência no banco). O uso de CPU tem correlação semelhante (r = 0,818), o que reforça a hipótese de contenção de recursos."
  ),
  p([
    r("Existe relação? ", { bold: true }),
    r(
      "Sim, existe um padrão aparente e mensurável. É importante destacar que correlação não prova causalidade — outros fatores (consultas ao banco, cache, rede) podem influenciar. Ainda assim, a força da correlação e a coerência com o uso de CPU tornam a hipótese de contenção de recursos a explicação mais provável para a lentidão nos horários de pico."
    ),
  ])
);

/* 5 conclusao */
filhos.push(
  titulo("5. Conclusão"),
  titulo("5.1 Aplicação profissional — recomendação para o profissional de ADS", 2),
  p(
    "Os dados mostram que o sistema funciona bem na maior parte do tempo, mas degrada de forma previsível quando a carga aumenta. O tempo de resposta médio (371 ms) é aceitável, porém a manhã concentra as maiores medianas (455,5 ms), o maior uso de CPU (média de 60,2%) e 75% dos erros 5xx (21 de 28). Como o número de usuários explica 66% da variação do tempo de resposta, a recomendação é objetiva:"
  ),
  lista(
    "Definir um limite de segurança em torno de 70 a 80 usuários simultâneos para o servidor atual e alertar quando esse patamar for atingido."
  ),
  lista(
    "Otimizar o caminho crítico antes de escalar hardware: revisar consultas mais pesadas (empréstimos e listagens com JOIN), criar índices nas chaves estrangeiras e ativar cache para consultas de leitura do acervo."
  ),
  lista(
    "Configurar o pool de conexões do Hibernate conforme a carga real e monitorar tempo de resposta, CPU e erros 5xx."
  ),
  lista(
    "Planejar capacidade para o pico da manhã, avaliando escalonamento horizontal ou uma janela de degradação controlada."
  ),
  titulo("5.2 Estatística e Inteligência Artificial", 2),
  p(
    "Os dados poderiam alimentar um modelo de regressão capaz de prever o tempo de resposta a partir do número de usuários simultâneos (e, em uma versão completa, de requisições por minuto e uso de CPU). O modelo permitiria:"
  ),
  lista("alertar antes da degradação, estimando o tempo esperado para a carga atual;"),
  lista("apoiar o dimensionamento do servidor com base na previsão de usuários por turno;"),
  lista(
    "detectar anomalias, sinalizando medições muito acima do previsto (como o registro de 646 ms);"
  ),
  lista("priorizar melhorias nas consultas que mais impactam o tempo de resposta."),
  p(
    "Tecnicamente, seria um problema de aprendizado supervisionado (regressão), implementável com o scikit-learn (LinearRegression, train_test_split, mean_absolute_error), usando os registros como treino e teste."
  )
);

/* referencias */
filhos.push(
  titulo("Referências Bibliográficas"),
  p(
    "BUSSAB, Wilton de O.; MORETTIN, Pedro A. Estatística básica. São Paulo: Saraiva.",
    { align: AlignmentType.LEFT, after: 60 }
  ),
  p("TRIOLA, Mario F. Introdução à estatística. Rio de Janeiro: LTC.", {
    align: AlignmentType.LEFT,
    after: 120,
  }),
  p(
    "MONTGOMERY, Douglas C.; RUNGER, George C. Estatística aplicada e probabilidade para engenheiros. Rio de Janeiro: LTC.",
    { align: AlignmentType.LEFT, after: 60 }
  ),
  p(
    "SCIKIT-LEARN. Documentação oficial: aprendizagem supervisionada e regressão linear. Disponível em: https://scikit-learn.org/stable/supervised_learning.html. Acesso em: 1 dez. 2026.",
    { align: AlignmentType.LEFT, after: 60 }
  )
);

/* apendice */
const csv = fs
  .readFileSync(path.join(DOCS, "dados", "aed_dataset.csv"), "utf8")
  .trim()
  .split(/\r?\n/)
  .slice(1)
  .map((l) => l.split(","))
  .sort((a, b) => Number(a[0]) - Number(b[0]));

filhos.push(
  new Paragraph({
    heading: HeadingLevel.HEADING_1,
    pageBreakBefore: true,
    spacing: { after: 120 },
    children: [
      new TextRun({
        text: "Apêndice A — Base de dados utilizada",
        font: FONTE,
        size: 26,
        bold: true,
        color: AZUL,
      }),
    ],
  }),
  p(
    "Os 40 registros de monitoramento utilizados nos cálculos (arquivo completo: aed_dataset.csv).",
    { after: 160 }
  ),
  tabela(
    ["id", "Data", "Turno", "Usuários", "Req./min", "Tempo (ms)", "CPU (%)", "Erros 5xx"],
    csv.map((l) => [
      l[0],
      l[1].split("-").reverse().join("/"),
      l[2],
      l[3],
      l[4],
      l[5],
      l[6].replace(".", ","),
      l[7],
    ]),
    {
      size: 16,
      larguras: [700, 1600, 1200, 1300, 1200, 1500, 1200, 1300],
      alinhamentos: [
        AlignmentType.CENTER,
        AlignmentType.CENTER,
        AlignmentType.LEFT,
        AlignmentType.RIGHT,
        AlignmentType.RIGHT,
        AlignmentType.RIGHT,
        AlignmentType.RIGHT,
        AlignmentType.RIGHT,
      ],
    }
  )
);

/* ---------------- documento ---------------- */
const doc = new Document({
  creator: "Isabella Batista",
  title: "Introdução à Estatística para Inteligência Artificial — O que os dados dizem sobre um sistema?",
  description: "Relatório de Introdução à Estatística para Inteligência Artificial",
  styles: {
    default: {
      document: {
        run: { font: FONTE, size: 22 },
        paragraph: { spacing: { line: 264, after: 80 } },
      },
    },
  },
  sections: [
    {
      properties: {
        page: {
          margin: { top: 1134, right: 1134, bottom: 1134, left: 1134 }, // 2 cm
        },
      },
      footers: {
        default: new Footer({
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({ text: "Página ", size: 18, font: FONTE, color: CINZA }),
                new TextRun({ children: [PageNumber.CURRENT], size: 18, font: FONTE, color: CINZA }),
                new TextRun({ text: " de ", size: 18, font: FONTE, color: CINZA }),
                new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 18, font: FONTE, color: CINZA }),
              ],
            }),
          ],
        }),
      },
      children: filhos,
    },
  ],
});

const saida = process.env.AED_SAIDA || path.join(DOCS, "AED-relatorio.docx");
Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(saida, buf);
  console.log("ok:", saida, buf.length, "bytes");
});
