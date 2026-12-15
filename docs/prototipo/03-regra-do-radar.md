# Regra do radar

Implementada em `PriceRadarAnalyzer` (domínio puro, sem Spring/SQL). Recebe a lista de cotações de **uma viagem** e devolve a análise.

## Entradas

- todas as cotações da viagem (`price_cents`, `observed_at`), em qualquer ordem; o analisador ordena por `observed_at` (empate: ordem de entrada);
- constantes: `WINDOW_DAYS = 90`, `MIN_SAMPLES = 14`, `TREND_WINDOW_DAYS = 7`, `TREND_STABLE_THRESHOLD_PERCENT = 1.0`.

## Passo a passo

1. **Cotação atual** = a cotação mais recente (`current`).
2. **Janela** = `[current.observedAt - 90 dias, current.observedAt)`.
3. **Histórico de referência (baseline)** = cotações anteriores à atual dentro da janela. A cotação atual **não** entra na própria referência.
4. **Amostra insuficiente:** se a baseline tiver **menos de 14 cotações**, a classificação é `INSUFFICIENT_DATA` e as estatísticas ficam nulas. O histórico disponível continua sendo exibido.
5. Com baseline suficiente, ordenar os preços e calcular:
   - **P25, P50 (mediana) e P75** por interpolação linear entre ranks (método R-7, o mesmo de `numpy.percentile`/planilhas): `rank = p * (n - 1)`; interpola entre `⌊rank⌋` e `⌈rank⌉`; arredonda para o centavo mais próximo.
   - **mínimo**, **máximo** e **média** dos preços da baseline.
6. **Classificação** (comparando centavos inteiros com os percentis já arredondados):
   - `current ≤ P25` → **`GOOD_PRICE`** (bom preço / abaixo do normal);
   - `P25 < current ≤ P75` → **`NORMAL`** (preço normal);
   - `current > P75` → **`ABOVE_NORMAL`** (acima do normal).
7. **Indicadores**:
   - `variationFromTypicalPercent` = `(current - P50) / P50 × 100`, arredondado em 1 casa decimal (HALF_UP). Negativo = abaixo do típico.
   - `positionPercentile` = `round(quantidade de cotações da baseline ≤ current / n × 100)` — "mais barato do que X% das cotações".
   - **Tendência de 7 dias**: referência = cotação da baseline mais recente com `observed_at ≤ current.observedAt - 7 dias`. Se não existir, `trend = UNKNOWN` e `trend7DaysPercent = null`. Senão `trend7DaysPercent = (current - referência) / referência × 100` (1 casa, HALF_UP) e:
     - `> = 1,0%` → `UP`;
     - `<= -1,0%` → `DOWN`;
     - entre `-1,0%` e `1,0%` → `STABLE`.
8. **Histórico exibido** = baseline + cotação atual, em ordem cronológica crescente.

## Contexto da viagem (camada de aplicação)

- `daysUntilDeparture` = `departureDate - hoje` em dias, com `Clock` injetável (testes usam relógio fixo).
- `departureWeekday` = dia da semana da data de ida (`MONDAY`…`SUNDAY`).

## Por que quartis e não média ± desvio padrão

- Um único preço fora da curva (remarcação, feriado, erro de coleta) move a média e infla o desvio; mediana e quartis quase não mudam.
- O rótulo fica fácil de explicar: "está no quartil mais barato dos últimos 90 dias".
- É conservador por construção: só 25% das cotações históricas caem abaixo do P25; o rótulo "bom preço" não é banalizado.

## Casos de borda cobertos por teste

- zero cotações (não acontece na API; viagem sem histórico não é listada) e uma única cotação → histórico insuficiente;
- exatamente 13 cotações na baseline → insuficiente; 14 → já classifica;
- cotação atual exatamente igual ao P25 → `GOOD_PRICE`; igual ao P75 → `NORMAL`; um centavo acima do P75 → `ABOVE_NORMAL`;
- cotação fora da janela de 90 dias é ignorada;
- cotações fora de ordem na entrada são ordenadas;
- baseline com valores repetidos;
- tendência sem 7 dias de histórico → `UNKNOWN`; com exatamente 1% de variação → `UP`.
