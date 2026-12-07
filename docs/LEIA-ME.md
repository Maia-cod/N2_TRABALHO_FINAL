# Trabalho de Introdução à Estatística para Inteligência Artificial

**Tema:** O que os dados dizem sobre um sistema?
**Base:** sistema de gestão de biblioteca (Java + JPA/Hibernate + MySQL) deste repositório.
**Entrega:** 13/12/2026, pelo Teams.

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `AED-relatorio.docx` | **Versão de entrega editável** (capa, tabelas, gráficos, apêndice, numeração de páginas) |
| `AED-relatorio.pdf` | Versão pronta para enviar no Teams (4 páginas de conteúdo + capa + apêndice) |
| `AED-relatorio.md` | Versão estendida em Markdown, para consulta |
| `dados/aed_dataset.csv` | Base simulada: 40 registros × 8 variáveis |
| `dados/resultados.json` | Medidas, correlações, regressão e quartis calculados |
| `img/*.png` | Gráficos finais (histograma, boxplot, dispersão) |
| `img/*.svg` | Versões vetoriais dos mesmos gráficos |
| `scripts/gerar_analise.js` | Gera a base, os cálculos e os gráficos |
| `scripts/gerar_docx.js` | Gera o `.docx` a partir dos resultados |

## Antes de entregar

1. Conferir os dados da capa (nome, turma CMP1222/C01, disciplina e professora já preenchidos).
2. Revisar o texto (a leitura crítica do aluno faz parte da avaliação).
3. O `AED-relatorio.pdf` já está pronto; se editar o `.docx`, exporte novamente (Arquivo → Salvar como → PDF).
4. O PDF tem 6 páginas: capa, 4 páginas de conteúdo e 1 de apêndice com a base — dentro do pedido de “3 a 4 páginas” de desenvolvimento.

## Regerar tudo

```powershell
node docs/scripts/gerar_analise.js
npm install docx
node docs/scripts/gerar_docx.js "E:\CODIGO\ATIVIDADES_PUC\JAVA_POO_BD_ALEXANDRE\N1"
```

## Aviso importante

Os dados são **simulados para fins didáticos**, com semente pseudoaleatória fixa (reproduzível).
Todos os números do relatório saem do CSV — se a base mudar, basta rodar os dois scripts novamente.

## Resumo dos resultados

- Tempo de resposta: média 371,05 ms · mediana 369 ms · desvio-padrão 106,99 ms (CV 28,8%)
- Usuários simultâneos: média 60,35 · mediana 60,5 · desvio-padrão 23,18 (CV 38,4%)
- Manhã: maior mediana (455,5 ms), maior CPU média (60,2%) e 21 dos 28 erros 5xx
- Relação usuários × tempo: r = 0,815 · r² = 0,664 · `tempo ≈ 144,04 + 3,76 × usuários`
- CPU × tempo: r = 0,818
