# PassHub — Radar de Preços

Protótipo de um mini sistema que guarda o histórico de preços de passagens de algumas rotas e mostra, de forma clara, se o preço atual de uma viagem está abaixo ou acima do normal.

> **Sobre os dados do piloto:** o desafio cita dados fornecidos para o piloto, mas eles não estavam disponíveis neste repositório. Por isso o protótipo usa uma base **sintética**, gerada na migration de seed, com rotas e preços plausíveis em reais. O modelo e as regras foram feitos para receber dados reais sem precisar mudar a estrutura.

## 1. Quem usa o radar

O usuário final é o **viajante que quer economizar**: alguém que pesquisa passagem pelo celular ou computador para uma viagem a passeio ou para visitar a família, e não é analista de dados. Ele não quer planilha nem gráfico complicado; ele quer uma resposta rápida para uma decisão que já está tomando.

Em menos de cinco segundos olhando a tela, essa pessoa quer saber:

- **Esse preço está caro ou barato agora?** — a resposta principal, com um rótulo simples e visível.
- **Quanto custa hoje?** — o preço atual, em reais.
- **Qual é o preço normal dessa viagem?** — para comparar com o valor que está vendo.
- **Quanto eu economizo (ou pago a mais) em relação ao normal?** — a diferença em reais e em porcentagem.
- **Esse número é confiável?** — se existe histórico suficiente para afirmar algo.

O que ele **não** quer: precisar interpretar média, desvio padrão ou entender de onde veio cada ponto do histórico. Isso fica por trás do rótulo, disponível para quem quiser conferir.

## 2. O que é um "bom preço"

Para o radar, "bom preço" não é um valor absoluto (R$ 300 é bom? depende da rota e da data), e sim a **posição do preço atual dentro do histórico da mesma viagem**.

- **Viagem** = rota (origem → destino) + data de ida. É isso que o viajante está comparando.
- **Referência** = cotações dessa mesma viagem nos **últimos 90 dias** anteriores à cotação atual, com no mínimo **14 cotações**. Sem isso, o radar responde "histórico insuficiente" em vez de arriscar um palpite.
- **Medida** = mediana (o "preço típico") e quartis (P25 e P75), que dividem o histórico em quatro partes iguais. Usamos mediana e quartis em vez da média porque a média é puxada por valores extremos (uma passagem de R$ 5.000 fora da curva distorce tudo). A mediana mostra o que a viagem costuma custar de verdade.

Com isso, a classificação fica:

| Rótulo | Regra | O que significa |
| --- | --- | --- |
| **Bom preço** | preço atual ≤ P25 | está no quartil mais barato do histórico recente; é mais barato do que cerca de 75% das cotações do período |
| **Preço normal** | P25 < preço atual ≤ P75 | está dentro da faixa típica da viagem |
| **Acima do normal** | preço atual > P75 | está no quartil mais caro; a viagem já esteve mais barata recentemente |
| **Histórico insuficiente** | menos de 14 cotações anteriores | ainda não há base confiável para dizer se está caro ou barato |

O rótulo nunca aparece sozinho: ele vem acompanhado da explicação, por exemplo, *"R$ 329 está 22% abaixo do preço típico de R$ 420 e abaixo da faixa típica (R$ 398 – R$ 510)"*. Assim o viajante entende o "porquê" sem precisar de estatística.

## 3. O que pode dar errado se o radar errar

O erro mais grave é dizer **"bom preço" quando a passagem está cara**. O viajante compra com medo de perder a oportunidade e paga mais caro do que pagaria esperando; pior, ele confia na ferramenta e depois descobre que foi enganado. Para a PassHub, isso destrói a confiança justamente no momento da decisão de compra.

Por isso o protótipo toma alguns cuidados:

- **Não classifica sem amostra mínima.** Com menos de 14 cotações anteriores, mostra "histórico insuficiente". Um falso "bom preço" é pior do que admitir que ainda não sabe.
- **Compara a mesma viagem.** Rota + data de ida, nunca uma rota parecida ou outra época do ano.
- **Usa medida robusta.** Mediana e quartis não são arrastados por um preço fora da curva.
- **Mostra a base do cálculo.** Preço típico, faixa típica, mínimo, máximo, quantidade de cotações e período ficam visíveis.
- **Não promete o futuro.** O radar diz como o preço de hoje se compara ao histórico; não afirma que o preço vai cair nem manda "compre agora".
- **Evita erro de arredondamento.** Preços são guardados em centavos (inteiro), não em ponto flutuante.

## 4. Que dados guardar (o que é fixo e o que muda)

Olhando para os dados que passam pelo radar, há três grupos:

- **Fixo:** a rota (origem, destino, códigos IATA e nomes das cidades). Não muda a cada consulta.
- **Muda devagar:** a data de ida da viagem monitorada. Uma rota tem várias viagens (datas diferentes).
- **Muda o tempo todo:** o preço e o momento em que ele foi coletado, além da fonte da coleta.

Isso vira três tabelas:

| Tabela | O que guarda | Campos principais |
| --- | --- | --- |
| `routes` | a rota fixa | `id`, `origin_iata`, `origin_city`, `destination_iata`, `destination_city`, `created_at` |
| `trips` | uma viagem monitorada (rota + data de ida) | `id`, `route_id`, `departure_date`, `created_at` — único por `(route_id, departure_date)` |
| `price_observations` | cada cotação de preço ao longo do tempo | `id`, `trip_id`, `price_cents`, `currency`, `observed_at`, `source` |

Relação: uma rota tem várias viagens; uma viagem tem várias cotações. A consulta do radar é sempre "pegue as cotações desta viagem, ordenadas por data, e analise o histórico recente" — por isso o índice em `(trip_id, observed_at)`.

Detalhes do modelo, decisões e o diagrama completo estão em [`docs/`](docs/).

## 5. O que mais ajuda o viajante (além de caro ou barato)

Tudo isso é mostrado na tela de detalhe da viagem, quando o dado existe:

- **Faixa típica (P25–P75), mínimo e máximo** do período, para dar noção de quanto o preço costuma oscilar.
- **Posição no histórico:** "mais barato do que X% das cotações dos últimos 90 dias".
- **Tendência dos últimos 7 dias:** o preço está subindo, caindo ou estável.
- **Antecedência da viagem em dias** e **dia da semana da ida**, que ajudam a contextualizar a compra.
- **Transparência:** quantidade de cotações usadas, janela de análise e data da última atualização.

Ficam fora do escopo do protótipo (e anotados como próximos passos): aeroportos próximos, ida e volta, bagagem, comparação entre companhias, alertas de preço, login e coleta automática de dados reais.

## 6. Como rodar o protótipo

Pré-requisitos: Docker (para o PostgreSQL), Java 21 + Maven, Node 24 + pnpm.

```bash
# 1. Banco de dados (PostgreSQL 18 na porta host 5439)
docker compose up -d

# 2. Back-end (Spring Boot) — http://localhost:8080
cd backend && ./mvnw spring-boot:run          # no Windows: .\mvnw.cmd spring-boot:run

# 3. Front-end (Vite) — http://localhost:5173 (proxy /api → http://localhost:8080)
cd frontend && pnpm install && pnpm dev
```

O Flyway cria o schema e a base sintética do piloto na primeira subida do back-end. Portas/configurações podem ser trocadas por variáveis de ambiente: `SERVER_PORT`, `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` no back; `VITE_API_PROXY_TARGET` no front.

Testes:

```bash
cd backend && ./mvnw test                      # 30 testes: domínio + integração HTTP→PostgreSQL (Testcontainers)
cd frontend && pnpm test                       # 50 testes de unidade/componentes (Vitest + Testing Library + MSW)
cd frontend && pnpm e2e                        # 9 testes E2E (Playwright) com back + front + banco reais
```

Para o E2E, deixe o banco no ar (`docker compose up -d`) e instale o Chromium uma vez com `cd frontend && pnpm exec playwright install chromium`. O Playwright sobe o back-end de teste na porta `18080` e o Vite na `5173` (pode sobrescrever com `E2E_BACKEND_PORT` / `E2E_FRONTEND_PORT`).

## 7. Estrutura do repositório e documentação

```
backend/    API REST em Spring Boot (monolito modular, DDD no contexto "radar")
frontend/   SPA em React + Vite + TypeScript + Tailwind + shadcn/ui (Feature-Sliced Design),
            dashboard editorial no sistema "Ink" (Archivo + Martian Mono, papel/tinta/dourado),
            com tema claro e escuro, KPIs, panorama de preços, distribuição, tabela/cartões
docs/       documentação institucional e de protótipo
```

- [`docs/institucional/`](docs/institucional/) — contexto da PassHub, problema do viajante, definição de bom preço, impacto e pesquisas (Google Flights, Skyscanner e por que o preço varia).
- [`docs/prototipo/`](docs/prototipo/) — arquitetura, modelo de dados, regras do radar, API, estratégia de testes e plano de implementação.
- [`docs/adr/`](docs/adr/) — decisões de arquitetura registradas (monolito modular + FSD, PostgreSQL/Flyway/JDBC, regra de bom preço por quartis).
