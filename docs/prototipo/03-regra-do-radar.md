# Regra do radar

Implementada em `PriceRadarAnalyzer` (domínio puro, sem Spring/SQL). Recebe todas as ofertas coletadas de **uma rota** e devolve a análise.

## Da planilha à série histórica

Cada linha da planilha é uma oferta: `(data da coleta, companhia, número do voo, preço)`. Em um mesmo dia uma rota tem de 1 a 3 ofertas de voos/companhias diferentes.

- **Série histórica** = para cada data, o **menor preço do dia** na rota ("daily best").
- **Oferta atual** = a oferta mais barata da data mais recente; empate resolvido por companhia e depois número do voo.
- **Ofertas da última coleta** = todas as ofertas da data mais recente, ordenadas por preço.

## Entradas

- todas as ofertas da rota (`observedDate`, `airline`, `flightNumber`, `priceCents`), em qualquer ordem;
- constantes: `WINDOW_DAYS = 90`, `MIN_SAMPLES = 14`, `TREND_WINDOW_DAYS = 7`, `TREND_STABLE_THRESHOLD_PERCENT = 1.0`.

## Passo a passo

1. `latestDate` = maior `observedDate`; `latestOffers` = ofertas dessa data ordenadas por preço, companhia e voo; `currentOffer` = a primeira.
2. **Baseline** = menores preços diários das datas em `[latestDate - 90 dias, latestDate)` (a data atual não entra na própria referência).
3. **Amostra insuficiente:** se houver menos de **14 datas** na baseline, classificação `INSUFFICIENT_DATA`, estatísticas nulas; histórico disponível continua exibido.
4. Ordenar os preços da baseline e calcular **P25, P50 (mediana) e P75** por interpolação linear (R-7): `rank = p × (n − 1)`, interpola entre `⌊rank⌋` e `⌈rank⌉`, arredonda para o centavo.
5. **Classificação** (comparando centavos inteiros com os percentis arredondados):
   - `current ≤ P25` → `GOOD_PRICE` (bom preço / abaixo do normal);
   - `P25 < current ≤ P75` → `NORMAL`;
   - `current > P75` → `ABOVE_NORMAL` (acima do normal).
6. **Indicadores**:
   - `variationFromTypicalPercent` = `(current − P50) / P50 × 100`, 1 casa decimal (HALF_UP). Negativo = abaixo do típico.
   - `positionPercentile` = `round(dias da baseline com preço ≤ current / n × 100)`.
   - **Tendência de 7 dias**: referência = menor preço diário da baseline na data mais recente com `data ≤ latestDate − 7 dias`. Variação em % (1 casa, HALF_UP): `≥ 1,0%` → `UP`; `≤ −1,0%` → `DOWN`; entre → `STABLE`; sem referência → `UNKNOWN`.
7. **Histórico exibido** = baseline + data atual, em ordem cronológica (um ponto por dia).

## Por que mínimo diário e não todas as ofertas

- Compara produto com produto: o menor preço de hoje contra o menor preço que a rota oferecia nos dias anteriores. Se comparássemos a oferta de hoje com todas as ofertas históricas (inclusive as caras), o rótulo "bom preço" ficaria mais fácil e menos conservador.
- Usar mediana e quartis evita que um pico atípico distorça o "normal".
- O resultado é conservador: só ~25% dos dias históricos ficam abaixo do P25.

## Como a interface comunica a incerteza

Quando `classification = INSUFFICIENT_DATA` (menos de 14 dias de histórico anterior), a interface não força um veredito:

- selo **“Histórico insuficiente”** em cinza, no lugar de “bom preço”/“acima do normal”;
- manchete **“Ainda não dá para dizer se está caro ou barato”** + texto com quantos dias existem e quantos faltam;
- painel **“Ainda coletando histórico”** com barra de progresso e contador **“X de 14 dias de histórico”** no lugar dos cartões de estatística;
- gráfico só com a linha do menor preço diário, **sem faixa típica nem preço típico**;
- painel de contexto reduzido a última coleta e companhia mais barata, avisando que tendência e posição aparecem quando houver dias suficientes.

## Ofertas da última coleta (bônus)

Além da classificação, o detalhe mostra todas as ofertas da data mais recente com preço e diferença percentual em relação à mais barata — respondendo "qual é a companhia mais barata agora nessa rota?".

## Alerta simulado (além do radar)

O detalhe também permite simular um alerta: o viajante informa um preço-alvo (padrão P25) e vê quantos dias anteriores tiveram o menor preço diário igual ou abaixo desse alvo, a última data em que isso aconteceu e o menor preço do período; o alvo vira uma linha tracejada no gráfico. É uma simulação local (salva no navegador), sem previsão nem notificação real. A regra está detalhada em [`07-alerta-simulado.md`](07-alerta-simulado.md).

## Casos de borda cobertos por teste

- uma única data → histórico insuficiente; 13 datas → insuficiente; 14 datas → já classifica;
- ofertas caras no mesmo dia não alteram o mínimo diário; várias ofertas no dia atual → vale a mais barata; empate resolvido por companhia/voo;
- ofertas/dias fora da janela de 90 dias ignorados (dia exatamente 90 dias antes incluído);
- atual exatamente no P25 → bom preço; exatamente no P75 → normal; um centavo acima → acima do normal;
- variação arredondada em 1 casa; baseline constante; entradas fora de ordem; histórico sempre cronológico.
