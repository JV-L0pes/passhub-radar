# PassHub — Radar de Preços

**Português** | [English](README.en.md)

## O que esse projeto faz

O PassHub Radar de Preços guarda o histórico de preços de passagens de várias rotas ao longo do tempo e mostra, de forma clara, se o **menor preço atual de cada rota está abaixo ou acima do normal**. Em vez de o viajante olhar um valor solto na tela e tentar adivinhar se está caro, o radar compara esse valor com o histórico da própria rota e devolve um rótulo curto — bom preço, preço normal, acima do normal ou histórico insuficiente — sempre acompanhado dos números que justificam a resposta.

É um mini sistema full stack: a planilha do piloto é carregada no PostgreSQL, uma API em Spring Boot calcula a análise e uma SPA em React mostra o painel, o ranking de preços, as ofertas da última coleta, a comparação entre companhias e o padrão semanal de preços.

> **Dados do piloto:** a base é a planilha fornecida no desafio, salva em [`data/precos-ficticios.csv`](data/precos-ficticios.csv): **1008 cotações**, **6 rotas**, **4 companhias** e **90 datas de coleta** (15/09/2026 a 13/12/2026). A coluna `data` é a data da coleta da cotação — não é a data de ida da viagem. O número do voo identifica a oferta daquele dia e não se repete de forma estável entre datas. O CSV é carregado no PostgreSQL pela migration `V2__seed_pilot_data.sql`, gerada por [`scripts/generate-seed-sql.mjs`](scripts/generate-seed-sql.mjs).

## Quem é o usuário

O usuário final é o **viajante que quer economizar**: alguém que pesquisa passagem pelo celular ou computador para uma viagem a passeio ou para visitar a família, e não é analista de dados. Ele não quer planilha nem gráfico complicado; ele quer uma resposta rápida para uma decisão que já está tomando.

Em menos de cinco segundos olhando a tela, essa pessoa quer saber:

- **O preço está caro ou barato agora?** — a resposta principal, com um rótulo simples e visível.
- **Quanto custa hoje e qual é a melhor oferta?** — o menor preço da coleta mais recente e a companhia/voo dessa oferta.
- **Qual é o preço normal dessa rota?** — para comparar com o valor que está vendo.
- **Quanto eu economizo (ou pago a mais) em relação ao normal?** — a diferença em reais e em porcentagem.
- **Esse número é confiável?** — se existe histórico suficiente para afirmar algo.

O que ele **não** quer: precisar interpretar média, desvio padrão ou entender de onde veio cada ponto do histórico. Isso fica por trás do rótulo, disponível para quem quiser conferir.

## O que é um "bom preço"

Para o radar, "bom preço" não é um valor absoluto (R$ 300 é bom? depende da rota), e sim a **posição do menor preço atual dentro do histórico da mesma rota**.

- **Série histórica** = para cada rota, o **menor preço de cada dia** (a oferta mais barata entre as disponíveis naquela coleta). É o valor que um viajante disposto a escolher a melhor oferta da rota pagaria naquele dia.
- **Preço atual** = a oferta mais barata da coleta mais recente da rota.
- **Referência** = os menores preços diários dos **90 dias anteriores** à coleta mais recente, com no mínimo **14 dias** de histórico. Sem isso, o radar responde "histórico insuficiente" em vez de arriscar um palpite.
- **Medida** = mediana (o "preço típico") e quartis (P25 e P75). Usamos mediana e quartis em vez da média porque a média é puxada por valores extremos.

Com isso, a classificação fica:

| Rótulo | Regra | O que significa |
| --- | --- | --- |
| **Bom preço** | menor preço atual ≤ P25 | está no quartil mais barato do histórico recente; é mais barato do que cerca de 75% dos dias do período |
| **Preço normal** | P25 < menor preço atual ≤ P75 | está dentro da faixa típica da rota |
| **Acima do normal** | menor preço atual > P75 | está no quartil mais caro; a rota já esteve mais barata recentemente |
| **Histórico insuficiente** | menos de 14 dias de histórico anterior | ainda não há base confiável para dizer se está caro ou barato |

O rótulo nunca aparece sozinho: ele vem acompanhado da explicação, por exemplo, *"R$ 791,81 está 12,2% acima do preço típico de R$ 706,00 e acima da faixa típica (R$ 655,69 – R$ 744,50)"*. Assim o viajante entende o "porquê" sem precisar de estatística.

### Como a interface comunica a incerteza (histórico insuficiente)

Quando a rota tem menos de 14 dias de histórico anterior, a tela **não improvisa um rótulo de caro ou barato**:

- o selo mostra **“Histórico insuficiente”** (em cinza, sem a cor de oportunidade ou alerta) no lugar de “bom preço”/“acima do normal”;
- o texto principal vira **“Ainda não dá para dizer se está caro ou barato”**, seguido de *“São X dias de histórico e o radar precisa de pelo menos 14 para comparar com segurança.”*;
- no lugar das estatísticas (preço típico, faixa típica, mínimo/máximo) aparece o painel **“Ainda coletando histórico”** com uma barra de progresso e o contador **“X de 14 dias de histórico”**;
- o gráfico mostra apenas a linha do menor preço diário disponível, **sem faixa típica nem linha de preço típico**;
- o painel de contexto exibe só última coleta e companhia mais barata, explicando que tendência e posição no histórico aparecem quando houver dias suficientes.

Esse estado é coberto por testes de componente, integração e domínio; como as 6 rotas da planilha atual já têm entre 77 e 89 dias de histórico, ele não aparece no seed, mas está pronto para qualquer rota nova.

## O que pode dar errado se o radar errar

O erro mais grave é dizer **"bom preço" quando a passagem está cara**. O viajante compra com medo de perder a oportunidade e paga mais caro do que pagaria esperando; pior, ele confia na ferramenta e depois descobre que foi enganado. Para a PassHub, isso destrói a confiança justamente no momento da decisão de compra.

Por isso o protótipo toma alguns cuidados:

- **Não classifica sem amostra mínima.** Com menos de 14 dias de histórico, mostra "histórico insuficiente".
- **Compara a mesma rota e a mesma série.** Menor preço diário contra menor preço diário, nunca ofertas de produtos diferentes.
- **Usa medida robusta.** Mediana e quartis não são arrastados por um preço fora da curva.
- **Mostra a base do cálculo.** Preço típico, faixa típica, mínimo, máximo, dias usados e período ficam visíveis.
- **Não promete o futuro.** O radar diz como o preço de hoje se compara ao histórico; não afirma que o preço vai cair nem manda "compre agora".
- **Evita erro de arredondamento.** Preços são guardados em centavos (inteiro), não em ponto flutuante.

## Que dados guardar (o que é fixo e o que muda)

Olhando para a planilha, há três grupos:

- **Fixo:** a rota (origem, destino e cidades) e a companhia aérea.
- **Muda por oferta:** o número do voo, a data da coleta e o preço.
- **Não vira entidade própria:** o número do voo aparece em 988 valores para 1008 linhas (quase sempre uma única vez), então não é uma série estável de um mesmo voo ao longo do tempo — é um atributo da oferta naquele dia.

Isso vira três tabelas:

| Tabela | O que guarda | Campos principais |
| --- | --- | --- |
| `routes` | a rota fixa | `id`, `origin_iata`, `origin_city`, `destination_iata`, `destination_city`, `created_at` |
| `airlines` | a companhia aérea | `id`, `name`, `created_at` — único por `name` |
| `price_observations` | cada oferta coletada | `id`, `route_id`, `airline_id`, `flight_number`, `observed_date`, `price_cents`, `currency`, `source` |

**Por que uma tabela aponta para a outra (chaves estrangeiras):** `price_observations.route_id` aponta para `routes.id` porque cada cotação pertence a exatamente uma rota — assim a origem e o destino ficam guardados uma única vez e não se repetem em cada linha. `price_observations.airline_id` aponta para `airlines.id` porque cada oferta é de uma companhia, e o nome dela também fica em um lugar só. Já o número do voo não vira tabela `flights`: ele fica como coluna em `price_observations` porque aparece em 988 valores para 1008 linhas e quase nunca forma uma série estável do mesmo voo; uma tabela de voos teria centenas de registros sem histórico e não ajudaria a comparar preços da rota.

A chave natural de uma cotação é `(route_id, observed_date, flight_number, airline_id)` — o CSV não tem duplicatas nessa combinação, e essa restrição é garantida no banco. A consulta do radar agrupa as cotações da rota por `observed_date`, pega o menor preço de cada dia e analisa os últimos 90 dias — por isso o índice em `(route_id, observed_date DESC, price_cents)`.

Detalhes do modelo, decisões e o diagrama completo estão em [`docs/`](docs/).

## O que mais ajuda o viajante (além de caro ou barato)

Tudo isso é mostrado na tela de detalhe da rota, quando o dado existe:

- **Panorama de preços com small multiples:** cada rota tem sua própria linha do tempo de 90 dias (menor preço diário), com a faixa típica (P25–P75) ao fundo e o marcador do preço atual.
- **Faixa típica (P25–P75), mínimo e máximo** do período, para dar noção de quanto o preço costuma oscilar.
- **Posição no histórico:** "mais barato do que X% dos dias".
- **Tendência dos últimos 7 dias:** o menor preço está subindo, caindo ou estável.
- **Companhias por rota:** matriz com o preço médio de cada companhia em cada rota nos 90 dias, destacando a companhia que ofereceu o menor preço com mais frequência.
- **Quando os preços sobem:** índice semanal do menor preço diário por dia da semana da coleta (normalizado por rota, 100 = média da rota).
- **Ofertas da última coleta:** comparação entre as ofertas disponíveis na data mais recente (companhia, voo, preço e diferença em relação ao menor preço), destacando a **companhia mais barata** da rota naquele dia.
- **Alerta simulado:** no detalhe, o viajante define quanto quer pagar e vê o que o histórico já respondeu a esse alvo; o alvo aparece como linha tracejada no gráfico e pode ser salvo no navegador para acompanhar no painel.
- **Transparência:** dias usados, janela de análise e data da última coleta.

### Alerta simulado: e se o preço chegar ao seu alvo?

O radar responde se o preço está caro ou barato agora; o **alerta simulado** responde a pergunta seguinte: *o preço que eu quero pagar é realista para esta rota?* No detalhe da rota, o viajante digita um preço-alvo (o padrão é o P25, teto do bom preço, com atalhos para o preço típico e o mínimo do período) e vê na hora:

- **se dispararia hoje** (preço atual igual ou abaixo do alvo);
- **quantos dias anteriores** tiveram o menor preço diário igual ou abaixo do alvo, em número e porcentagem;
- **a última vez** em que o preço chegou lá e **o menor preço do período**;
- **quanto falta** em reais e porcentagem para o preço atual chegar ao alvo;
- o alvo como **linha tracejada no gráfico** do histórico.

O alerta pode ser salvo no navegador e aparece no painel com o status de cada rota ("Dispararia agora" ou "Faltam R$ X"). Por que isso ajuda quem vai viajar: o viajante deixa de esperar um preço que nunca existiu ou de comprar no susto por medo de perder uma oferta que ainda está cara — ele vê a evidência do próprio histórico (por exemplo, em GRU→GIG o teto do bom preço, R$ 655,69, apareceu em 23 dos 89 dias anteriores, 26%, última vez em 11/12/2026; hoje faltam R$ 136,12, 17,2%). E, coerente com o radar, a tela deixa claro que é uma **simulação local**: não envia notificação, não prevê o futuro e não garante que o preço vai voltar ao alvo. A regra está em [`docs/prototipo/07-alerta-simulado.md`](docs/prototipo/07-alerta-simulado.md).

Ficam fora do escopo do protótipo (e anotados como próximos passos): alertas reais com envio de e-mail/push, cadastro de novas rotas pela interface, coleta automática de dados reais, ida e volta, bagagem e login.

## Como rodar o protótipo

Pré-requisitos: Docker (para o PostgreSQL), Java 21 + Maven, Node 24 + pnpm.

```bash
# 1. Banco de dados (PostgreSQL 18 na porta host 5439)
docker compose up -d

# 2. Back-end (Spring Boot) — http://localhost:8080
cd backend && ./mvnw spring-boot:run          # no Windows: .\mvnw.cmd spring-boot:run

# 3. Front-end (Vite) — http://localhost:5173 (proxy /api → http://localhost:8080)
cd frontend && pnpm install && pnpm dev
```

### Conexão com o PostgreSQL

O `docker-compose.yml` na raiz sobe o PostgreSQL 18 usado pelo back-end. Configuração padrão (também definida em `backend/src/main/resources/application.yml`):

| Item | Valor padrão |
| --- | --- |
| Container | `passhub-radar-db` (`postgres:18-alpine`) |
| Host / porta | `localhost:5439` (mapeada para `5432` dentro do container) |
| Banco | `passhub_radar` |
| Usuário / senha | `passhub` / `passhub` |
| URL JDBC | `jdbc:postgresql://localhost:5439/passhub_radar` |
| Volume | `passhubdesafio_passhub_radar_pgdata` (montado em `/var/lib/postgresql`) |

Verificando a conexão:

```bash
docker compose ps                                             # container deve estar "healthy"
docker exec passhub-radar-db psql -U passhub -d passhub_radar -c "\dt"
docker exec passhub-radar-db psql -U passhub -d passhub_radar -c "SELECT count(*) FROM price_observations;"
```

O Flyway cria o schema e carrega a planilha do piloto na primeira subida do back-end. Se você já tinha um volume antigo do protótipo (seed sintético anterior), recrie o volume com `docker compose down -v && docker compose up -d`. Portas/configurações podem ser trocadas por variáveis de ambiente: `SERVER_PORT`, `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` no back; `VITE_API_PROXY_TARGET` no front. Os testes de integração não dependem desse container: o Testcontainers sobe um PostgreSQL 18 efêmero com as mesmas migrations.

Para regerar a migration de seed a partir do CSV: `node scripts/generate-seed-sql.mjs`.

Testes:

```bash
cd backend && ./mvnw test                      # 34 testes: domínio + integração HTTP→PostgreSQL (Testcontainers) + integridade do seed
cd frontend && pnpm test                       # 58 testes de unidade/componentes (Vitest + Testing Library + MSW)
cd frontend && pnpm e2e                        # 10 testes E2E (Playwright) com back + front + banco reais
```

Para o E2E, deixe o banco no ar (`docker compose up -d`) e instale o Chromium uma vez com `cd frontend && pnpm exec playwright install chromium`. O Playwright sobe o back-end de teste na porta `18080` e o Vite na `5173` (pode sobrescrever com `E2E_BACKEND_PORT` / `E2E_FRONTEND_PORT`).

### Consultas SQL de referência

[`sql/consultas_radar.sql`](sql/consultas_radar.sql) traz as consultas SQL equivalentes à regra do radar: tabelas e volume carregado, por rota o menor preço, preço médio diário, mediana/quartis, tendência de 7 dias e classificação (`BOM_PRECO`, `NORMAL`, `ACIMA_DO_NORMAL`, `HISTORICO_INSUFICIENTE`), além das ofertas da última coleta. A regra de "bom preço" está justificada em comentários no próprio arquivo. Para executar:

```bash
docker cp sql/consultas_radar.sql passhub-radar-db:/tmp/consultas_radar.sql
docker exec passhub-radar-db psql -U passhub -d passhub_radar -v ON_ERROR_STOP=1 -f /tmp/consultas_radar.sql
```

O resultado bate com a API e com os testes: `SSA→GIG` como `BOM_PRECO` (R$ 263,53; P25 R$ 277,76; mediana R$ 298,07; P75 R$ 315,47) e as demais rotas como `ACIMA_DO_NORMAL`.

## Estrutura do repositório e documentação

```
backend/    API REST em Spring Boot (monolito modular, DDD no contexto "radar")
frontend/   SPA em React + Vite + TypeScript + Tailwind + shadcn/ui (Feature-Sliced Design),
            dashboard editorial no sistema "Ink" (Archivo + Martian Mono, papel/tinta/dourado),
            com tema claro e escuro, KPIs, panorama de preços, distribuição, alerta simulado e tabela/cartões
data/       planilha do piloto: precos-ficticios.csv
scripts/    gerador da migration de seed a partir do CSV
sql/        consultas SQL de referência (menor preço, média, tendência e regra de bom preço)
docs/       documentação institucional e de protótipo
```

- [`docs/institucional/`](docs/institucional/) — contexto da PassHub, problema do viajante, definição de bom preço, impacto, pesquisas e análise da planilha.
- [`docs/prototipo/`](docs/prototipo/) — arquitetura, modelo de dados, regras do radar, alerta simulado, API, estratégia de testes e plano de implementação.
- [`docs/adr/`](docs/adr/) — decisões de arquitetura registradas.
- [`DECISOES.md`](DECISOES.md) — prioridades, o que ficou de fora, onde a IA errou, o que foi pesquisado e a conferência das consultas SQL contra os dados.
