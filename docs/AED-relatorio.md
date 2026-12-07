<!--
  Trabalho de Introdução à Estatística para Inteligência Artificial
  Base de dados simulada do Sistema de Gestão de Biblioteca (Java + JPA/Hibernate + MySQL).
  Números gerados por docs/scripts/gerar_analise.js (semente fixa = reproduzível).
  Conteúdo em docs/dados/aed_dataset.csv e docs/dados/resultados.json.
-->

# INTRODUÇÃO À ESTATÍSTICA PARA INTELIGÊNCIA ARTIFICIAL

<p align="center">
  <img src="img/logo-puc.png" alt="PUC Goiás" width="180">
</p>

### O que os dados dizem sobre um sistema?

<br>

**Aluna:** Isabella Batista
**Curso:** Superior de Tecnologia em Análise e Desenvolvimento de Sistemas
**Instituição:** Pontifícia Universidade Católica de Goiás (PUC Goiás)
**Turma:** CMP1222/C01
**Disciplina:** Introdução à Estatística para Inteligência Artificial
**Professora:** Natália Silva Nascimento Araújo
**Data de entrega:** 13/12/2026

> **Versão:** este Markdown é a versão estendida (com a base completa). Os arquivos de entrega são `AED-relatorio.docx` e `AED-relatorio.pdf`, com 4 páginas de conteúdo + capa + apêndice.

<br>

---

## 1. Introdução

Este trabalho analisa dados de utilização de um **sistema de gestão de biblioteca**, desenvolvido em Java com JPA/Hibernate e banco de dados MySQL, cujas funcionalidades são o cadastro de alunos, professores, livros e categorias e o controle de empréstimos e devoluções.

Para avaliar o comportamento do sistema, foi construída uma base com **40 registros de monitoramento**, coletados em 20 dias úteis (05/10/2026 a 30/10/2026), com dois registros por dia em turnos diferentes. Cada registro representa uma medição do sistema em funcionamento: quantos usuários estavam conectados, quantas requisições eram processadas, quanto tempo o sistema levava para responder, quanto da CPU era utilizada e quantos erros HTTP 5xx ocorreram.

> **Observação metodológica:** os dados são **simulados para fins didáticos**, com valores coerentes com o funcionamento esperado de um sistema web com banco de dados. A base completa está em `docs/dados/aed_dataset.csv` e todos os cálculos podem ser reproduzidos com `node docs/scripts/gerar_analise.js`.

A questão central investigada é:

> **“O que os dados nos dizem sobre o funcionamento e a utilização desse sistema?”**

Para responder, o trabalho segue quatro etapas: conhecer os dados, descrevê-los com medidas estatísticas e gráficos, investigar a relação entre duas variáveis e transformar os resultados em uma recomendação profissional, incluindo uma possível aplicação em Inteligência Artificial.

---

## 2. Conhecendo os dados

### 2.1 Descrição da base

A base possui **40 observações** e **8 variáveis**. Cada linha é uma medição independente do sistema em um turno de um dia útil. O volume de uso varia naturalmente ao longo do dia: a manhã concentra mais alunos na biblioteca e no portal, a tarde tem movimento intermediário e a noite é o período mais tranquilo.

### 2.2 Variáveis e tipos

| Variável | Tipo | Classificação | O que representa |
|---|---|---|---|
| `id` | Qualitativa nominal | Identificador | Número sequencial do registro (1 a 40) |
| `data` | Qualitativa ordinal (temporal) | Temporal | Dia em que a medição foi feita |
| `turno` | Qualitativa nominal | Categórica | Manhã, Tarde ou Noite |
| `usuarios_simultaneos` | Quantitativa discreta | Numérica | Usuários conectados ao sistema no momento da medição |
| `requisicoes_por_minuto` | Quantitativa discreta | Numérica | Requisições processadas pelo servidor por minuto |
| `tempo_resposta_ms` | Quantitativa contínua | Numérica | Tempo médio de resposta do sistema, em milissegundos |
| `uso_cpu_percent` | Quantitativa contínua | Numérica | Percentual de uso da CPU do servidor |
| `erros_5xx` | Quantitativa discreta | Numérica | Quantidade de erros de servidor registrados na medição |

**Pergunta investigada:** *o tempo de resposta do sistema aumenta quando há mais usuários simultâneos?*

Essa pergunta foi escolhida porque afeta diretamente a experiência do usuário e porque a resposta gera uma decisão prática de infraestrutura — algo comum na rotina de quem desenvolve e mantém sistemas.

---

## 3. Análise estatística

Foram escolhidas duas variáveis quantitativas: **tempo de resposta (ms)** e **número de usuários simultâneos**. Como se trata de uma amostra (n = 40), o desvio-padrão foi calculado com denominador **n − 1**:

```
média    = Σx / n
variância = Σ(x − média)² / (n − 1)
desvio-padrão = √variância
coeficiente de variação (CV) = (desvio-padrão / média) × 100
```

### 3.1 Medidas calculadas

| Medida | Tempo de resposta (ms) | Usuários simultâneos |
|---|---:|---:|
| Média | 371,05 | 60,35 |
| Mediana | 369,00 | 60,50 |
| Mínimo | 159 | 19 |
| Máximo | 646 | 112 |
| Desvio-padrão | 106,99 | 23,18 |
| Coeficiente de variação | 28,8% | 38,4% |
| 1º quartil (Q1) | 294,75 | 40,50 |
| 3º quartil (Q3) | 440,25 | 76,50 |

### 3.2 Interpretação

**Tempo de resposta.** O tempo médio foi de **371 ms**, e a mediana ficou em **369 ms** — valores praticamente iguais. Isso indica uma distribuição **aproximadamente simétrica**, sem concentração de valores muito extremos puxando a média. A amplitude, porém, é grande: o sistema respondeu entre **159 ms** e **646 ms**, uma diferença de 487 ms. O desvio-padrão de **107 ms** confirma que os tempos variam bastante de um registro para outro; o coeficiente de variação de **28,8%** mostra uma dispersão alta para uma métrica de desempenho. Ou seja: **a média de 371 ms esconde momentos em que o sistema ficou cerca de 1,7 vez mais lento que o normal**.

**Usuários simultâneos.** A média foi de **60,35 usuários** e a mediana de **60,5**, também próximas. A variação aqui é ainda maior (CV = **38,4%**), com mínimo de **19** e máximo de **112** usuários. Isso mostra que o sistema opera em faixas de carga muito diferentes ao longo do dia — o que é esperado em uma biblioteca, mas precisa ser considerado no dimensionamento do servidor.

### 3.3 Gráfico 1 — Histograma do tempo de resposta

![Histograma do tempo de resposta](img/grafico_histograma.png)

O histograma agrupa os tempos em classes de 50 ms. A maior concentração está entre **250 ms e 500 ms** (31 dos 40 registros, 77,5%), com a classe mais frequente em **300–350 ms** (8 registros). Apenas **1 medição** ultrapassou 600 ms (646 ms), e 4 ficaram acima de 500 ms. A forma lembra uma distribuição normal levemente assimétrica à direita: a maioria dos atendimentos é rápida, mas existem casos de lentidão que puxam a média para cima.

> **O que o gráfico mostra:** o comportamento típico é bom (abaixo de 500 ms), mas existe uma “cauda” de registros lentos que precisa ser investigada — e é justamente nela que os erros aparecem.

### 3.4 Gráfico 2 — Boxplot do tempo de resposta por turno

![Boxplot do tempo de resposta por turno](img/grafico_boxplot.png)

| Turno | n | Mediana (ms) | Q1 – Q3 (ms) | Média (ms) | Erros 5xx |
|---|---:|---:|---:|---:|---:|
| Manhã | 14 | 455,5 | 427,5 – 510,3 | 470,6 | 21 |
| Tarde | 13 | 347,0 | 305,0 – 396,0 | 354,4 | 7 |
| Noite | 13 | 272,0 | 221,0 – 340,0 | 280,5 | 0 |

O boxplot deixa claro que **o turno é um fator determinante** no desempenho. A manhã tem a maior mediana (455,5 ms), a faixa mais alta e o único outlier superior (646 ms); a noite é a mais rápida e estável (mediana 272 ms, sem outliers). Além disso, **21 dos 28 erros 5xx do período ocorreram pela manhã** — justamente quando o sistema está mais lento. A tarde aparece como situação intermediária.

---

## 4. Relação entre as variáveis

### 4.1 Gráfico de dispersão

![Dispersão entre usuários simultâneos e tempo de resposta](img/grafico_dispersao.png)

O gráfico de dispersão relaciona **usuários simultâneos (eixo X)** com **tempo de resposta (eixo Y)**. Cada ponto é uma das 40 medições; a reta vermelha é a reta de ajuste linear.

**Correlação de Pearson:** `r = 0,815` → correlação linear **forte e positiva**.
**Coeficiente de determinação:** `r² = 0,664` → cerca de **66%** da variação do tempo de resposta é explicada pela variação no número de usuários.
**Reta de regressão:** `tempo ≈ 144,04 + 3,76 × usuários`

Na prática, cada usuário simultâneo adicional está associado a um acréscimo de aproximadamente **3,8 ms** no tempo médio de resposta. Com 40 usuários, a reta prevê ≈ 294 ms; com 100 usuários, ≈ 520 ms — valor próximo do que foi observado nos registros mais carregados (526 ms e 646 ms com 109 e 112 usuários).

### 4.2 Comportamento observado

Os pontos sobem da esquerda para a direita de forma consistente: **quanto mais usuários conectados, maior tende a ser o tempo de resposta**. O padrão não é perfeito — há dispersão em torno da reta, e um registro com 58 usuários e apenas 159 ms aparece como exceção (provável momento de cache aquecido ou pouca concorrência no banco). A variável **uso de CPU** apresenta correlação semelhante (`r = 0,818`), o que reforça a explicação: o aumento de carga eleva o uso de CPU e, com isso, o tempo de resposta.

**Existe relação?** Sim, existe um padrão aparente e mensurável. É importante destacar que **correlação não prova causalidade** — outros fatores (consultas ao banco, cache, rede) podem influenciar. Ainda assim, a força da correlação e a coerência com o uso de CPU tornam a hipótese de **contenção de recursos** a explicação mais provável para a lentidão nos horários de pico.

---

## 5. Conclusão

### 5.1 Aplicação profissional — recomendação para o profissional de ADS

Os dados mostram que o sistema funciona bem na maior parte do tempo, mas **degrada de forma previsível quando a carga aumenta**. O tempo de resposta médio (371 ms) é aceitável, porém a manhã concentra as maiores medianas (455,5 ms), o maior uso de CPU (média de 60,2%) e **75% dos erros 5xx** (21 de 28). Como o número de usuários explica 66% da variação do tempo de resposta, a recomendação é objetiva:

1. **Definir um limite de segurança em torno de 70 a 80 usuários simultâneos** para o servidor atual e alertar quando esse patamar for atingido.
2. **Otimizar o caminho crítico antes de escalar hardware:** revisar consultas mais pesadas (empréstimos e listagens com `JOIN`), criar índices nas chaves estrangeiras e ativar cache para consultas de leitura do acervo.
3. **Configurar o pool de conexões do Hibernate** de acordo com a carga real e monitorar tempo de resposta, CPU e erros 5xx (por exemplo, com métricas e alertas).
4. **Planejar capacidade para o turno da manhã**, que é o pico: se houver aumento de usuários, avaliar escalonamento horizontal (mais instâncias da aplicação) ou uma janela de manutenção/degradação controlada em vez de deixar o sistema responder lentamente.

Em resumo: *não é necessário trocar o sistema; é necessário conhecer seu limite e proteger o horário de pico.*

### 5.2 Estatística e Inteligência Artificial

Os dados coletados poderiam alimentar um **modelo de regressão** capaz de **prever o tempo de resposta a partir do número de usuários simultâneos** (e, em uma versão mais completa, de requisições por minuto e uso de CPU). Esse modelo permitiria:

- **alertar antes da degradação**, estimando o tempo de resposta esperado para a carga atual;
- **apoiar o dimensionamento** do servidor com base na previsão de usuários por turno;
- **detectar anomalias**, sinalizando medições muito acima do previsto (como o registro de 646 ms) para investigação;
- **priorizar melhorias** nas consultas que mais impactam o tempo de resposta.

Tecnicamente, seria um problema de **aprendizado supervisionado (regressão)**, que pode ser implementado com bibliotecas como o **scikit-learn** (`LinearRegression`, `train_test_split`, `mean_absolute_error`), usando os próprios registros como conjunto de treino e teste.

---

## Referências Bibliográficas

BUSSAB, Wilton de O.; MORETTIN, Pedro A. **Estatística básica**. São Paulo: Saraiva.

TRIOLA, Mario F. **Introdução à estatística**. Rio de Janeiro: LTC.

MONTGOMERY, Douglas C.; RUNGER, George C. **Estatística aplicada e probabilidade para engenheiros**. Rio de Janeiro: LTC.

SCIKIT-LEARN. **Documentação oficial: aprendizagem supervisionada e regressão linear**. Disponível em: https://scikit-learn.org/stable/supervised_learning.html. Acesso em: 1 dez. 2026.

---

## Apêndice A — Base de dados utilizada (40 registros)

| id | Data | Turno | Usuários | Req./min | Tempo (ms) | CPU (%) | Erros 5xx |
|---:|---|---|---:|---:|---:|---:|---:|
| 1 | 05/10/2026 | Noite | 52 | 130 | 362 | 34,7 | 0 |
| 2 | 05/10/2026 | Manhã | 58 | 175 | 388 | 40,1 | 0 |
| 3 | 06/10/2026 | Noite | 44 | 104 | 346 | 36,1 | 0 |
| 4 | 06/10/2026 | Manhã | 90 | 225 | 424 | 66,5 | 1 |
| 5 | 07/10/2026 | Tarde | 46 | 119 | 305 | 35,4 | 0 |
| 6 | 07/10/2026 | Manhã | 80 | 222 | 439 | 60,3 | 1 |
| 7 | 08/10/2026 | Manhã | 85 | 222 | 544 | 70,4 | 2 |
| 8 | 08/10/2026 | Manhã | 86 | 222 | 487 | 63,5 | 1 |
| 9 | 09/10/2026 | Noite | 29 | 72 | 217 | 20,1 | 0 |
| 10 | 09/10/2026 | Tarde | 57 | 157 | 387 | 41,4 | 0 |
| 11 | 12/10/2026 | Tarde | 88 | 239 | 425 | 68,9 | 2 |
| 12 | 12/10/2026 | Noite | 34 | 93 | 255 | 33,2 | 0 |
| 13 | 13/10/2026 | Noite | 26 | 67 | 221 | 21,6 | 0 |
| 14 | 13/10/2026 | Tarde | 49 | 116 | 330 | 38,6 | 0 |
| 15 | 14/10/2026 | Tarde | 69 | 184 | 376 | 52,0 | 0 |
| 16 | 14/10/2026 | Noite | 37 | 100 | 337 | 32,2 | 0 |
| 17 | 15/10/2026 | Manhã | 109 | 285 | 526 | 73,4 | 4 |
| 18 | 15/10/2026 | Manhã | 112 | 287 | 646 | 79,5 | 5 |
| 19 | 16/10/2026 | Manhã | 75 | 168 | 438 | 54,4 | 0 |
| 20 | 16/10/2026 | Manhã | 83 | 205 | 476 | 64,9 | 1 |
| 21 | 19/10/2026 | Tarde | 60 | 153 | 285 | 44,7 | 0 |
| 22 | 19/10/2026 | Noite | 32 | 99 | 340 | 33,4 | 0 |
| 23 | 20/10/2026 | Manhã | 76 | 194 | 444 | 60,5 | 1 |
| 24 | 20/10/2026 | Tarde | 58 | 163 | 159 | 40,8 | 0 |
| 25 | 21/10/2026 | Manhã | 76 | 199 | 467 | 59,3 | 1 |
| 26 | 21/10/2026 | Noite | 36 | 88 | 272 | 29,0 | 0 |
| 27 | 22/10/2026 | Manhã | 63 | 177 | 389 | 45,4 | 0 |
| 28 | 22/10/2026 | Noite | 41 | 111 | 254 | 35,2 | 0 |
| 29 | 23/10/2026 | Noite | 31 | 60 | 347 | 26,6 | 0 |
| 30 | 23/10/2026 | Tarde | 61 | 166 | 347 | 47,4 | 0 |
| 31 | 26/10/2026 | Tarde | 58 | 162 | 476 | 51,0 | 0 |
| 32 | 26/10/2026 | Noite | 39 | 107 | 274 | 31,0 | 0 |
| 33 | 27/10/2026 | Noite | 19 | 37 | 220 | 13,6 | 0 |
| 34 | 27/10/2026 | Tarde | 70 | 175 | 331 | 55,6 | 3 |
| 35 | 28/10/2026 | Tarde | 78 | 194 | 396 | 61,1 | 2 |
| 36 | 28/10/2026 | Manhã | 70 | 175 | 518 | 45,8 | 2 |
| 37 | 29/10/2026 | Manhã | 79 | 212 | 402 | 59,1 | 2 |
| 38 | 29/10/2026 | Noite | 22 | 43 | 202 | 18,2 | 0 |
| 39 | 30/10/2026 | Tarde | 68 | 188 | 298 | 53,9 | 0 |
| 40 | 30/10/2026 | Tarde | 68 | 182 | 492 | 54,2 | 0 |

*Arquivo completo em formato CSV: `docs/dados/aed_dataset.csv`.*
