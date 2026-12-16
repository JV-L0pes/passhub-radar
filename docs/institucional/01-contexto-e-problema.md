# Contexto e problema

## A PassHub

A PassHub é uma startup brasileira de turismo e tecnologia que nasceu de um projeto vencedor do Campus Mobile, da Claro. Ela usa dados e inteligência para ajudar pessoas a encontrar passagens aéreas mais baratas. O público é o viajante comum que quer economizar: quem viaja a passeio, visita a família ou planeja uma viagem com orçamento apertado e não tem tempo (nem paciência) para acompanhar preço de passagem todo dia.

## O problema

O preço de uma passagem aérea muda o tempo todo. O viajante vê um valor na tela, mas não tem referência para saber se aquele preço é bom ou caro. A decisão vira um chute: compra com medo de o preço subir ou espera com medo de ele subir ainda mais. Cada dia de dúvida é tempo e dinheiro perdidos.

O desafio da PassHub é construir a base de um mini sistema que:

1. guarde o histórico de preços de várias rotas;
2. mostre, de forma clara, se o menor preço atual de cada rota está abaixo ou acima do normal.

## Quem é o usuário final

O viajante que quer economizar, abrindo o radar no celular ou no computador. Ele não é analista de dados. Em menos de cinco segundos, ele quer saber:

- o preço atual está caro ou barato?
- quanto custa hoje, qual é a companhia/voo mais barato e quanto isso representa frente ao normal?
- existe base suficiente para confiar nessa resposta?

## O que é um "bom preço"

"Bom preço" é uma posição relativa dentro do histórico da mesma rota, não um valor absoluto. A planilha do piloto traz ofertas diárias (várias por dia em algumas rotas), sem data de ida. Por isso a série comparada é o **menor preço de cada dia** por rota, e o preço atual é a oferta mais barata da coleta mais recente. A regra:

- referência: menores preços diários dos últimos **90 dias** anteriores à coleta atual, com no mínimo **14 dias** de histórico;
- medida: **mediana** (preço típico) e **quartis** P25 e P75, robustos a valores extremos;
- **bom preço**: menor preço atual ≤ P25;
- **preço normal**: entre P25 e P75;
- **acima do normal**: acima do P75;
- **histórico insuficiente**: menos de 14 dias de histórico — o sistema não arrisca palpite.

O rótulo sempre aparece acompanhado dos números que o justificam.

## O que pode dar errado

O pior erro é um falso "bom preço": o viajante compra achando que fez um negócio quando está pagando caro. Ele perde dinheiro e perde a confiança na ferramenta; a PassHub perde credibilidade no momento mais importante, o da decisão de compra.

Mitigações no protótipo: amostra mínima obrigatória de dias, comparação sempre da mesma rota e da mesma série (mínimo diário contra mínimo diário), estatística robusta, exibição da base de cálculo e dos dados usados, linguagem que não promete o futuro e preços guardados em centavos inteiros.

## O que mais ajuda o viajante (além de caro ou barato)

- faixa típica (P25–P75), mínimo e máximo do período;
- posição no histórico ("mais barato do que X% dos dias");
- tendência dos últimos 7 dias (subindo, caindo ou estável);
- ofertas da última coleta, com a companhia mais barata e a diferença entre as ofertas do dia;
- dias usados, janela e data da última coleta.
