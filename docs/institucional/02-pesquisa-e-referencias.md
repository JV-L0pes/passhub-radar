# Pesquisa e referências

Antes de definir a regra do radar, olhamos como produtos de referência comunicam variação de preço e o que a literatura de viagens diz sobre por que o preço muda.

## Google Flights — "Price insights"

O Google Flights mostra um rótulo de três níveis (preço **baixo**, **típico** ou **alto**) em vez de um número solto, e costuma comparar o preço atual com uma **faixa típica** calculada a partir do histórico de preços da rota. A referência central é a **mediana** dos preços históricos, não a média simples, justamente para reduzir o efeito de valores extremos.

O que levamos para o protótipo:

- resposta em rótulo curto + explicação ("X% abaixo do preço típico");
- referência por rota, com janela de tempo explícita;
- mediana como "preço típico" e faixa em torno dela, em vez de um único número.

Fontes: [Google Flights — Price insights (via Going)](https://going.com/guides/google-flights-alerts) e [Flight Price Insights API — price band e low/typical/high](https://flightpowers.com/flights-api/price-insights).

## Skyscanner — alertas e tendências de preço

O Skyscanner explica que as companhias ajustam preços o tempo todo com base em procura, ocupação do voo, cancelamentos e modelos preditivos; que o melhor momento de compra varia por rota e temporada; e oferece alertas de preço para o viajante não precisar consultar todo dia. Também dá dicas de antecedência (em geral 1–3 meses para voos nacionais e 2–6 meses para internacionais) e de dias da semana, sempre com a ressalva de que varia por rota.

O que levamos para o protótipo:

- lembrar o viajante de que o preço muda e que a referência é o histórico daquela viagem;
- mostrar tendência recente e antecedência como informações de apoio, não como profecia;
- não prometer "o melhor dia" nem "vai cair".

Fontes: [Skyscanner — When are flights cheapest and why?](https://skyscanner.com/flights/advice/why-flight-prices-change-every-minute) e [Skyscanner — Price Alerts](https://www.skyscanner.com/tips-and-inspiration/always-get-best-airfare-available-skyscanner-price-alerts).

## Implicações para as decisões do protótipo

1. **Rótulo curto na lista, explicação no detalhe.** O viajante decide em segundos, mas pode conferir a base.
2. **Mediana e quartis em vez de média e desvio padrão.** Valores extremos são comuns em passagens e distorcem a média.
3. **Amostra mínima antes de opinar.** É preferível dizer "histórico insuficiente" a dar um falso "bom preço".
4. **Transparência como parte do produto.** Mostrar faixa típica, quantidade de cotações e período aumenta a confiança e educa o usuário.
5. **Contexto extra sem promessa.** Tendência de 7 dias, antecedência e dia da semana ajudam a decisão, mas não viram garantia.
