# ADR 0003 — "Bom preço" por quartis do histórico da mesma viagem

- **Status:** aceita
- **Contexto:** o viajante precisa de uma resposta curta e confiável sobre o preço atual; o piloto tem histórico diário curto e valores sujeitos a picos atípicos; o erro mais grave é o falso "bom preço".
- **Decisão:** comparar a cotação mais recente com as cotações anteriores da **mesma viagem** (rota + data de ida) nos últimos 90 dias, exigindo ao menos 14 cotações. Calcular P25, P50 e P75 por interpolação linear. Classificar: `≤ P25` bom preço; `> P25` e `≤ P75` normal; `> P75` acima do normal; abaixo de 14 cotações, histórico insuficiente.
- **Por quê:** mediana e quartis resistem a outliers; a regra é explicável em uma frase e conservadora (só 25% das cotações históricas viram "bom preço"); a amostra mínima evita classificar com ruído; comparar a mesma viagem controla sazonalidade e antecedência, que distorceriam uma comparação por rota "solta".
- **Consequências:** quanto mais longo e estável o histórico, mais confiável; a tela precisa deixar visíveis faixa, amostra e período; em viagens novas, o radar admite que ainda não sabe em vez de opinar.
