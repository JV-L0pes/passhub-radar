# A planilha do piloto — leitura, hipóteses e decisões

Arquivo: `data/precos-ficticios.csv` (fonte: `https://myclari.app/desafios-assets/passhub/precos-ficticios.csv`).

## O que tem no arquivo

- **1009 linhas** no total (incluindo o cabeçalho) → **1008 registros** de preço.
- Colunas: `data, origem, destino, companhia, numero_voo, preco`.
- **6 rotas**: GRU→GIG (230), CNF→SSA (78), POA→REC (156), BSB→FOR (158), GRU→CWB (156), SSA→GIG (230).
- **4 companhias**: VoeJá, CeuLinhas, AeroSul, RotaBrasil.
- **90 datas distintas** de coleta: 15/09/2026 a 13/12/2026 (uma coleta por dia para a maioria das rotas; CNF→SSA termina em 12/12).
- **988 números de voo distintos** para 1008 linhas: o número do voo quase nunca se repete entre datas — ele identifica a oferta daquele dia, não um voo estável ao longo do tempo.
- 1 a 3 ofertas por rota por dia; preços entre R$ 192,31 e R$ 1.024,40; sem valores nulos ou duplicados em `(data, origem, destino, companhia, numero_voo)`.

## Hipóteses por coluna

| Coluna | Identifica rota ou voo? | Muda a cada registro? | Precisa agora? |
| --- | --- | --- | --- |
| `data` | Não — é a data da **coleta** (não é a data de ida) | Muda | Sim: é o eixo temporal da série |
| `origem` / `destino` | Sim — juntos identificam a **rota** | Fixo por rota | Sim |
| `companhia` | Identifica quem oferece a oferta | Muda entre ofertas | Sim (bônus: companhia mais barata) |
| `numero_voo` | Identifica a **oferta** naquele dia; não é estável entre datas | Muda | Sim, como atributo da oferta (não como entidade própria) |
| `preco` | Não — é o valor coletado | Muda sempre | Sim |

## Como os dados se relacionam e a decisão de modelagem

- Uma rota tem várias ofertas ao longo dos dias; cada oferta tem data, companhia, voo e preço.
- Tentação inicial: `routes`, `trips` (rota + data de ida), `price_observations` — foi o modelo do primeiro protótipo. A planilha real não tem data de ida, então "viagem" foi substituída por **rota + coleta diária**.
- Tentação seguinte: separar `flights` (voos) e `prices`. Como 988 voos aparecem para 1008 linhas (quase todos uma única vez), uma tabela `flights` ficaria com ~988 registros de uma linha só, sem série histórica. Por isso o número do voo é atributo da cotação, não entidade.
- Decisão: **`routes`**, **`airlines`** e **`price_observations`**. A chave natural de uma cotação é `(route_id, observed_date, flight_number, airline_id)`, garantida por `UNIQUE` no banco. `id` autoincremental é chave técnica.

## Série do radar: por que o menor preço do dia

Cada dia tem ofertas de produtos diferentes (companhias e voos distintos). Comparar o preço de uma oferta isolada com ofertas de outro voo misturaria produtos. A série usada é o **menor preço de cada dia** por rota ("daily best") — é o valor que um viajante disposto a escolher a melhor oferta pagaria naquele dia — e o **preço atual** é a oferta mais barata da coleta mais recente. O detalhe da rota ainda lista todas as ofertas da última coleta para dar contexto (e mostrar a companhia mais barata).

## Bônus já suportados pela planilha

- **Companhia mais barata por rota** na última coleta (e comparação percentual entre as ofertas do dia).
- **Padrão por dia da semana da coleta:** os dados mostram índice médio de ~94 nos dias úteis (seg–qui) e ~107 de sexta a domingo (100 = média da rota). Virou a seção informativa "Quando os preços sobem" no painel — não é regra de classificação do radar.
- **Tendência de 7 dias** do menor preço diário.

## Pergunta feita ao Tutor de IA e resposta obtida

**Pergunta enviada:**

> Estou modelando um radar de preços a partir de uma planilha com `data, origem, destino, companhia, numero_voo, preco`. A coluna `data` é a data da coleta (não a data de ida) e o `numero_voo` quase não se repete entre datas (988 voos para 1008 linhas). Faz sentido ter três tabelas (`routes`, `airlines`, `price_observations`, com o voo como atributo da oferta) em vez de separar uma tabela de `flights`? E para comparar "preço de hoje" com o normal, é mais defensável usar o menor preço de cada dia por rota como série histórica, ou comparar cada oferta individualmente contra todas as ofertas da rota? Minha preocupação é não misturar produtos diferentes nem criar uma tabela de voos que não tem série histórica.

**Resposta exata do Tutor:**

> Excelente raciocínio sobre a modelagem, JV-L0pes! Separar a rota, a companhia e as observações de preço faz total sentido para evitar redundância e organizar os dados. Sobre a sua dúvida de comparar o "preço de hoje", pense no seguinte: um passageiro que quer viajar de A para B se importa mais com o preço do voo exato daquela companhia ou com o menor preço disponível para aquela rota naquele dia?

**Como a resposta entrou no projeto:** o Tutor validou a modelagem em `routes` + `airlines` + `price_observations` e direcionou a decisão para o **menor preço disponível para a rota naquele dia**. Por isso a série do radar é o menor preço diário por rota e o preço atual é a menor oferta da coleta mais recente (não a oferta de um voo/companhia específico). A visão por companhia não foi descartada: virou as **ofertas da última coleta** no detalhe e a matriz **“Companhias por rota”** no painel (preço médio e dias como menor preço), atendendo tanto quem quer o menor preço da rota quanto quem quer comparar companhias.
