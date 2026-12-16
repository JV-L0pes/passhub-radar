# Decisões, prioridades e aprendizados

Este arquivo registra o que eu priorizei, o que ficou de fora, onde a IA (usada como assistente de código e de pesquisa) errou ou foi corrigida, o que aprendi pesquisando na internet e como conferi as consultas SQL contra os dados reais do piloto.

## Conferência das consultas SQL contra os dados

Rodei [`sql/consultas_radar.sql`](sql/consultas_radar.sql) inteiro no PostgreSQL do projeto (`passhub-radar-db` na porta 5439) com `psql -v ON_ERROR_STOP=1`: as consultas básicas listaram as tabelas, confirmaram **6 rotas, 4 companhias e 1008 ofertas** e o `LIMIT 5` bateu com o CSV.

Depois comparei, rota a rota, o resultado da consulta principal com a API (`/api/routes` e `/api/routes/{id}`):

- **Resumo:** preço atual, preço típico (mediana), P25, P75, dias da base e classificação — **0 divergências** nas 6 rotas.
- **Detalhe:** também conferi média diária, variação vs típico, tendência de 7 dias e classificação — **0 divergências**.

Exemplos do que as duas fontes devolvem igual:

| Rota | Atual | Típico (P50) | P25–P75 | Dias | Tend. 7d | Classificação |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| GRU→GIG | R$ 791,81 | R$ 706,00 | R$ 655,69–R$ 744,50 | 89 | −7,6% | ACIMA_DO_NORMAL |
| SSA→GIG | R$ 263,53 | R$ 298,07 | R$ 277,76–R$ 315,47 | 89 | +11,4% | BOM_PRECO |

Em GRU→GIG o teto do bom preço (P25 = R$ 655,69) aparece como alvo padrão do alerta simulado: nos 89 dias anteriores ele foi atingido em **23 dias (26%)**, a última vez em **11/12/2026**; hoje faltam **R$ 136,12 (17,2%)** para o preço atual de R$ 791,81 chegar lá — os mesmos números da consulta SQL.

## O que eu priorizei

1. **Não dar um falso "bom preço".** O erro mais caro para o viajante é a ferramenta dizer que está barato quando está caro. Por isso a regra compara o menor preço da coleta mais recente com os menores preços diários anteriores da mesma rota em 90 dias, exige mínimo de 14 dias e usa mediana e quartis (P25/P75), não média. Sem amostra mínima, a resposta é "histórico insuficiente" — inclusive na interface, sem selo colorido nem gráfico com faixa típica.
2. **Dados reais do piloto dentro do banco.** Trocar o seed sintético pela planilha `data/precos-ficticios.csv` carregada via migration Flyway gerada por script, com chave natural única e teste de integridade (`SeedDataIntegrityTest`) conferindo contagem, soma, mínimos/máximos e duplicatas. `flight_number` ficou como atributo da oferta, não como tabela `flights`, porque há 988 números distintos em 1008 linhas.
3. **Explicar o rótulo.** A resposta curta sempre vem acompanhada dos números (preço típico, faixa, mínimo/máximo, dias usados, período) e de um detalhe com gráfico, ofertas da última coleta, comparação entre companhias e padrão semanal.
4. **Entregar o fluxo completo e testado.** PostgreSQL + Flyway, API Spring Boot com JDBC, SPA em React com FSD, SQL de referência, documentação em `docs/` (institucional, protótipo e ADRs) e README em português e inglês. Testes em todas as camadas: 34 no back-end, 58 no front-end e 10 E2E com banco, API e navegador reais.
5. **Interface útil e responsiva.** Sistema visual "Ink" (papel/tinta/dourado, Archivo + Martian Mono, cantos retos, fios e rótulos mono), tema claro/escuro com persistência e transição em círculo, layout sem rolagem horizontal de 390 a 1920 px. Sem enfeite que não ajude a ler o preço.
6. **Transparência sobre limites.** O protótipo diz que os dados são sintéticos, que a data é da coleta e não da viagem, e que o radar não prevê o futuro.

## O que ficou de fora (e por quê)

- **Alertas reais (e-mail, push, coleta automática):** exigiriam agendador, serviço de e-mail/push, credenciais e backend de inscrição; fora do escopo de um protótipo local. Em vez disso, entreguei um **alerta simulado** que usa só o histórico e fica salvo no navegador.
- **Previsão de preço, "melhor dia" ou "melhor antecedência para comprar":** a planilha não tem data de ida — a coluna `data` é a data da coleta. Sem data de viagem não dá para calcular antecedência com honestidade. O índice por dia da semana é descritivo da coleta (100 = média da rota) e não virou regra nem promessa.
- **Cadastro de novas rotas pela interface e login:** não são necessários para a pergunta central do desafio; a API já permite registrar ofertas manualmente (`POST /api/routes/{id}/observations`) e a migration carrega as rotas do piloto.
- **Tabela `flights`:** os números de voo não formam série estável; deixei o desenho de evolução futura documentado em `docs/prototipo/02-modelo-de-dados.md` em vez de criar uma tabela sem histórico útil.
- **Classificar por companhia:** a classificação é da rota (menor oferta do dia contra o histórico do mesmo tipo). A visão por companhia virou complemento (matriz "Companhias por rota" e ofertas da última coleta), não critério do rótulo.
- **SQLite, ida e volta, bagagem, outras moedas:** o banco do projeto é PostgreSQL (concorrência, migrations, Testcontainers); a planilha só tem BRL e trechos de ida. As consultas SQL de referência foram adaptadas para PostgreSQL.
- **Persistência dos alertas simulados em banco/multidispositivo:** são simulação local (`localStorage`), sem dados pessoais e sem envio ao servidor.

## Onde a IA errou e onde eu discordei

- **Modelagem inicial como viagens (`trips`).** Na primeira versão do protótipo, a IA tratou a coluna `data` da planilha como data de viagem e criou entidades de viagem (`trips`, detalhe de viagem, filtros e busca por viagem) com um seed sintético. Quando a planilha real entrou, isso estava errado: `data` é a **data da coleta**, não há data de ida e 988 dos 1008 números de voo aparecem uma única vez. Refiz o modelo para `routes`, `airlines` e `price_observations`, troquei `/api/trips` por `/api/routes`, removi as telas de viagem e criei a migration a partir do CSV. Foi o maior retrabalho do projeto e o erro mais claro da IA inicial.
- **Enfeites e tom que eu não pedi.** A IA acrescentou pontinhos de status nos KPIs e a frase "Sem chute, sem planilha", e a primeira proposta visual era um dashboard escuro genérico. Discordei: removi os pontos e a frase (não explicavam nada) e conduzi o visual para o estilo editorial do meu portfólio, com tema claro/escuro e a animação de revelação em círculo. A IA também precisou de correção para não fixar largura em px na coluna principal do layout.
- **Caminho "fácil" do roteiro (SQLite + script Python linha a linha).** Preferi discordar do atalho sugerido e manter PostgreSQL com migration Flyway gerada pelo script Node a partir do CSV, validando com `information_schema`/`psql`, API e teste de integridade. Deu mais trabalho, mas o ambiente e os testes ficaram iguais aos de produção.
- **Erro de SQL que só apareceu ao executar.** Na primeira escrita de `sql/consultas_radar.sql`, a IA tentou ordenar por `ORDER BY classificacao = 'BOM_PRECO' DESC`, usando o alias do `SELECT` dentro de uma expressão. O PostgreSQL recusou (`column "classificacao" does not exist`), porque alias não vale dentro de expressão no `ORDER BY`. Corrigi para ordenar por rota; a lição foi não confiar em consulta só "no papel": rodei o arquivo inteiro com `ON_ERROR_STOP=1` e comparei com a API.
- **Volume antigo do banco.** Consequência do primeiro erro: o banco local ainda tinha o seed sintético anterior, então foi preciso recriar o volume (`docker compose down -v && docker compose up -d`). Documentei isso no README para quem for rodar em uma máquina que já tinha a versão antiga.
- **Onde a IA ajudou de verdade:** na pesquisa de produtos de referência, na estruturação do radar por quartis, nos testes em todas as camadas e na revisão de acessibilidade/responsividade. A resposta do Tutor de IA sobre "o passageiro se importa mais com o preço do voo exato ou com o menor preço da rota naquele dia?" foi incorporada: a série do radar é o menor preço diário da rota, e a comparação por companhia ficou como informação complementar.

## O que pesquisei na internet e aprendi

- **Google Flights — "price insights":** mostra um rótulo de três níveis (baixo, típico, alto) em vez de um número solto e usa uma **faixa típica** calculada com a **mediana** do histórico da rota, para reduzir o efeito de preços extremos. Fonte consultada: [Google Flights alerts / price insights (Going)](https://going.com/guides/google-flights-alerts) e [Flight Price Insights API — price band](https://flightpowers.com/flights-api/price-insights). Aprendi a usar mediana/quartis e faixa típica em vez de média e desvio padrão.
- **Skyscanner — por que os preços mudam e alertas:** as companhias ajustam preços o tempo todo (procura, ocupação, cancelamentos, modelos preditivos); o melhor momento de compra varia por rota e temporada; alertas de preço existem para o viajante não consultar todo dia. Fontes: [When are flights cheapest and why?](https://skyscanner.com/flights/advice/why-flight-prices-change-every-minute) e [Price Alerts](https://www.skyscanner.com/tips-and-inspiration/always-get-best-airfare-available-skyscanner-price-alerts). Aprendi a **não prometer** "melhor dia" nem "vai cair", e a ideia dos alertas inspirou o alerta simulado local.
- **PostgreSQL — `percentile_cont` e funções de janela:** `percentile_cont(0.25) WITHIN GROUP (ORDER BY ...)` calcula percentil contínuo por interpolação linear (a mesma convenção R-7 implementada em `PriceRadarAnalyzer`), o que permitiu à consulta SQL reproduzir exatamente a classificação da API; e `DISTINCT ON` + CTEs resolvem a oferta mais barata da coleta mais recente de forma legível. Também pesquisei Flyway migrations e Testcontainers PostgreSQL 18 para manter o teste de integração fiel ao banco real.
- **Design e front-end:** estudei o sistema visual do meu portfólio (papel/tinta/dourado, Archivo variable + Martian Mono, fios, rótulos mono em caixa alta) e a View Transitions API (`startViewTransition`) para a revelação circular do tema, além da documentação do Recharts para os small multiples e referências de linhas no gráfico.

## A ideia criativa: alerta simulado

O radar responde "o preço está caro ou barato agora?". A pergunta que vem em seguida é: **"o preço que eu quero pagar é realista para esta rota?"**. Implementei o **alerta simulado** na tela de detalhe:

- o viajante informa um preço-alvo (padrão **P25**, o teto do "bom preço", com atalhos para típico e mínimo do período);
- a tela mostra se o alerta **dispararia hoje**, quantos dias anteriores tiveram o menor preço diário igual ou abaixo do alvo, o percentual, a última data em que isso aconteceu, o menor preço do período e quanto falta em reais/porcentagem;
- o alvo vira uma **linha tracejada no gráfico** do histórico;
- o alerta pode ser **salvo no navegador** e aparece no painel ("Dispararia agora" ou "Faltam R$ X / %"), com remoção;
- não há previsão nem notificação real: a tela diz que é simulação local baseada só no histórico.

**Por que ajuda quem vai viajar:** evita duas armadilhas — esperar um preço que nunca existiu e comprar no susto por medo de perder uma oferta que ainda está cara. Com o histórico na mão, a pessoa vê se o alvo já foi alcançado e com que frequência. Nos dados do piloto, o alvo P25 de GRU→GIG (R$ 655,69) já apareceu em 23 dos 89 dias anteriores (26%), enquanto o de SSA→GIG já está abaixo do teto de bom preço hoje (R$ 263,53 vs P25 R$ 277,76) e dispararia na hora. A regra está detalhada em [`docs/prototipo/07-alerta-simulado.md`](docs/prototipo/07-alerta-simulado.md) e o código em `frontend/src/features/simulate-price-alert/`.

## Verificações finais

- `sql/consultas_radar.sql`: executa sem erros no PostgreSQL e bate com a API em resumo e detalhe (0 divergências).
- Back-end: `./mvnw test` — 34 testes verdes.
- Front-end: `pnpm test` — 58 testes verdes em 11 arquivos; `pnpm lint` sem erros; `pnpm build` ok.
- E2E: `pnpm e2e` — 10 testes verdes (inclui alerta simulado salvo/recarregado e exibido no painel, e mobile sem overflow horizontal).
