# ADR 0004 — Modelo e série do radar a partir da planilha real do piloto

- **Status:** aceita
- **Contexto:** a planilha `data/precos-ficticios.csv` substituiu a base sintética. Ela tem `data, origem, destino, companhia, numero_voo, preco` — 1008 linhas, 6 rotas, 4 companhias, 90 datas de coleta (15/09/2026 a 13/12/2026) e 988 números de voo distintos. Não há data de ida; a coluna `data` é a data da coleta. Em um mesmo dia, uma rota tem de 1 a 3 ofertas de voos/companhias diferentes.
- **Decisões:**
  1. **Tabelas:** `routes`, `airlines` e `price_observations`. `flight_number` é atributo da oferta, não uma tabela `flights` — quase todo número de voo aparece uma única vez e não formaria série histórica. `trips`/data de ida foram removidos do modelo.
  2. **Chave natural da oferta:** `(route_id, observed_date, flight_number, airline_id)` com `UNIQUE`; `id` autoincremental é chave técnica.
  3. **Série do radar:** o menor preço de cada dia por rota ("daily best") é a série histórica; o preço atual é a oferta mais barata da coleta mais recente. O baseline são os menores preços diários dos 90 dias anteriores, com mínimo de 14 dias. Mediana e quartis (P25/P75) classificam em bom preço, normal, acima do normal ou histórico insuficiente.
  4. **Carregamento:** o CSV é versionado em `data/` e transformado pela migration `V2__seed_pilot_data.sql` por `scripts/generate-seed-sql.mjs`.
- **Por quê:** comparar mínimo diário com mínimo diário evita misturar produtos diferentes (voos/companhias distintas) e mantém o rótulo "bom preço" conservador; preserva a explicabilidade da regra mesmo com a granularidade real da planilha. A tabela `airlines` viabiliza o bônus "companhia mais barata por rota".
- **Consequências:** o preço atual passa a ser "a partir de" (menor oferta do dia mais recente); não há mais antecedência nem dia da semana da ida; a API migrou de `/api/trips` para `/api/routes`; o detalhe lista as ofertas da última coleta. Bancos locais antigos precisam de `docker compose down -v` para recriar o volume com as novas migrations.
