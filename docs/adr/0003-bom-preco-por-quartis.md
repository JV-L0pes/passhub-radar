# ADR 0003 — "Bom preço" por quartis do histórico da mesma viagem

- **Status:** aceita
- **Contexto:** o viajante precisa de uma resposta curta e confiável sobre o preço atual; o piloto tem histórico diário curto e valores sujeitos a picos atípicos; o erro mais grave é o falso "bom preço". Com a planilha real do piloto (ADR 0004), não há data de ida e cada data tem ofertas de voos/companhias diferentes.
- **Decisão:** comparar o **menor preço da coleta mais recente** com os **menores preços diários** anteriores da mesma rota nos últimos 90 dias, exigindo ao menos 14 dias de histórico. Calcular P25, P50 e P75 por interpolação linear. Classificar: `≤ P25` bom preço; `> P25` e `≤ P75` normal; `> P75` acima do normal; abaixo de 14 dias, histórico insuficiente.
- **Por quê:** mediana e quartis resistem a outliers; a regra é explicável em uma frase e conservadora (só 25% dos dias históricos viram "bom preço"); a amostra mínima evita classificar com ruído; comparar mínimo diário com mínimo diário compara produtos equivalentes (a melhor oferta disponível em cada dia) e não mistura ofertas caras de outros voos.
- **Consequências:** quanto mais longo e estável o histórico, mais confiável; a tela precisa deixar visíveis faixa, dias usados e período; em rotas novas, o radar admite que ainda não sabe em vez de opinar.
