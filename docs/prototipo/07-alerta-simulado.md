# Alerta simulado

Implementado em `features/simulate-price-alert` no front-end (lógica pura em `model/alertSimulation.ts`) e exibido no detalhe da rota (`AlertSimulator`) e no painel (`SimulatedAlertsPanel`).

## Pergunta que responde

O radar já responde "o preço está caro ou barato agora?". O alerta simulado responde a pergunta seguinte do viajante: **"o preço que eu quero pagar é realista para esta rota?"** — mostrando o que já aconteceu no histórico, sem prever o futuro.

## Regra

Entradas: série histórica do detalhe (`history`, baseline + data atual), preço atual (`current.priceCents`) e um alvo em centavos (`targetCents > 0`).

1. Os **dias anteriores** são `history` sem o último ponto (a data atual não entra na contagem de dias em que o alvo apareceu).
2. `daysAtOrBelow` = quantidade de dias anteriores com menor preço diário `≤ targetCents`.
3. `sharePercent` = `round(daysAtOrBelow / dias anteriores × 100)`.
4. `lastReachedDate` = última data anterior com preço `≤ targetCents` (ou `null`).
5. `lowestPreviousCents` = menor preço diário entre os dias anteriores.
6. `wouldTriggerNow` = `currentPriceCents ≤ targetCents`. Se verdadeiro, a evidência é `triggered` (dispararia hoje); senão, `seen` se já apareceu algum dia; senão, `never`.
7. `gapToTargetCents` = `currentPriceCents − targetCents`; `gapPercent` = `round(gapToTargetCents / currentPriceCents × 1000) / 10`.

O alvo padrão da tela é o **P25** (teto do "bom preço") quando há estatísticas; sem estatísticas, é o menor preço do histórico. Há atalhos para P25, preço típico (P50) e mínimo do período. O alvo digitado aparece como linha tracejada no gráfico do histórico (`PriceHistoryChart`).

## Persistência

O alerta salvo é apenas uma simulação local: `{ routeId, targetCents }` guardado em `localStorage` na chave `passhub-radar-alerts`. O painel lista os alertas salvos, mostra "Dispararia agora" ou quanto falta em reais/percentual e permite remover. Nada é enviado ao back-end; não há e-mail, push nem previsão.

## Por que não é previsão

A tela informa explicitamente que a simulação se baseia só no histórico da rota e não é garantia de que o preço voltará ao alvo. Se o alvo nunca apareceu no período, a interface mostra o menor preço do período como referência de quão longe ele está — sem sugerir que o preço vai cair.
