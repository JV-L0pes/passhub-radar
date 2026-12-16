-- PassHub — Radar de Preços
-- Consultas SQL de referência (PostgreSQL 18), executadas sobre o schema criado
-- por backend/src/main/resources/db/migration/V1__create_schema.sql.
--
-- Regra de "bom preço" (mesma implementada em PriceRadarAnalyzer no back-end):
--   1. Série histórica = menor preço de cada dia por rota ("daily best"),
--      porque um mesmo dia tem ofertas de voos/companhias diferentes.
--   2. Preço atual = menor oferta da coleta mais recente da rota.
--   3. Baseline = menores preços diários dos 90 dias anteriores à coleta mais
--      recente, exigindo no mínimo 14 dias de histórico.
--   4. Referência = P25, P50 (mediana) e P75 dos preços diários da baseline.
--   5. Classificação:
--        preço atual <= P25  -> BOM_PRECO   (quartil mais barato do histórico)
--        P25 < atual <= P75  -> NORMAL      (dentro da faixa típica)
--        atual > P75         -> ACIMA_DO_NORMAL
--        menos de 14 dias    -> HISTORICO_INSUFICIENTE
--   6. Tendência = variação % do preço atual contra o menor preço diário da
--      data mais recente <= (última coleta - 7 dias).
--
-- Por que quartis e não média? A média é arrastada por picos atípicos; mediana
-- e quartis são robustos e deixam o rótulo "bom preço" conservador (só ~25%
-- dos dias históricos ficam abaixo do P25). A amostra mínima de 14 dias evita
-- classificar com ruído.

-- 1) Consulta básica: tabelas e volume carregado ---------------------------------
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;

SELECT (SELECT count(*) FROM routes)            AS rotas,
       (SELECT count(*) FROM airlines)          AS companhias,
       (SELECT count(*) FROM price_observations) AS ofertas;

SELECT o.observed_date, r.origin_iata, r.destination_iata, a.name AS companhia,
       o.flight_number, o.price_cents
FROM price_observations o
JOIN routes r ON r.id = o.route_id
JOIN airlines a ON a.id = o.airline_id
ORDER BY o.observed_date, r.origin_iata, r.destination_iata, o.price_cents
LIMIT 5;

-- 2) Consulta principal: por rota, menor preço, preço médio, tendência e classificação
WITH daily_min AS (
    SELECT r.id AS route_id,
           r.origin_iata,
           r.destination_iata,
           o.observed_date,
           MIN(o.price_cents) AS min_price_cents
    FROM price_observations o
    JOIN routes r ON r.id = o.route_id
    GROUP BY r.id, r.origin_iata, r.destination_iata, o.observed_date
),
latest AS (
    SELECT route_id, MAX(observed_date) AS latest_date
    FROM daily_min
    GROUP BY route_id
),
current_offer AS (
    SELECT DISTINCT ON (o.route_id)
           o.route_id,
           o.observed_date,
           o.price_cents AS current_price_cents,
           a.name AS airline,
           o.flight_number
    FROM price_observations o
    JOIN airlines a ON a.id = o.airline_id
    JOIN latest l ON l.route_id = o.route_id AND l.latest_date = o.observed_date
    ORDER BY o.route_id, o.price_cents, a.name, o.flight_number
),
baseline AS (
    SELECT dm.route_id, dm.observed_date, dm.min_price_cents
    FROM daily_min dm
    JOIN latest l ON l.route_id = dm.route_id
    WHERE dm.observed_date < l.latest_date
      AND dm.observed_date >= l.latest_date - 90
),
stats AS (
    SELECT route_id,
           COUNT(*) AS sample_days,
           MIN(min_price_cents) AS min_daily_price_cents,
           ROUND(AVG(min_price_cents))::BIGINT AS avg_daily_price_cents,
           ROUND((percentile_cont(0.25) WITHIN GROUP (ORDER BY min_price_cents))::numeric)::BIGINT AS p25_cents,
           ROUND((percentile_cont(0.50) WITHIN GROUP (ORDER BY min_price_cents))::numeric)::BIGINT AS median_cents,
           ROUND((percentile_cont(0.75) WITHIN GROUP (ORDER BY min_price_cents))::numeric)::BIGINT AS p75_cents
    FROM baseline
    GROUP BY route_id
),
trend_ref AS (
    SELECT DISTINCT ON (b.route_id)
           b.route_id,
           b.observed_date AS ref_date,
           b.min_price_cents AS ref_price_cents
    FROM baseline b
    JOIN latest l ON l.route_id = b.route_id
    WHERE b.observed_date <= l.latest_date - 7
    ORDER BY b.route_id, b.observed_date DESC
)
SELECT r.id AS route_id,
       r.origin_iata || '→' || r.destination_iata AS rota,
       c.observed_date AS data_coleta,
       ROUND(c.current_price_cents / 100.0, 2) AS preco_atual_brl,
       c.airline AS companhia_mais_barata,
       c.flight_number AS voo_mais_barato,
       ROUND(s.min_daily_price_cents / 100.0, 2) AS menor_preco_90d_brl,
       ROUND(s.avg_daily_price_cents / 100.0, 2) AS preco_medio_diario_brl,
       ROUND(s.median_cents / 100.0, 2) AS preco_tipico_mediana_brl,
       ROUND(s.p25_cents / 100.0, 2) AS faixa_p25_brl,
       ROUND(s.p75_cents / 100.0, 2) AS faixa_p75_brl,
       s.sample_days AS dias_base,
       ROUND(((c.current_price_cents - s.median_cents) * 100.0 / s.median_cents)::numeric, 1) AS variacao_vs_tipico_pct,
       CASE
           WHEN tr.ref_price_cents IS NULL THEN NULL
           ELSE ROUND(((c.current_price_cents - tr.ref_price_cents) * 100.0 / tr.ref_price_cents)::numeric, 1)
       END AS tendencia_7d_pct,
       CASE
           WHEN s.sample_days IS NULL OR s.sample_days < 14 THEN 'HISTORICO_INSUFICIENTE'
           WHEN c.current_price_cents <= s.p25_cents THEN 'BOM_PRECO'
           WHEN c.current_price_cents <= s.p75_cents THEN 'NORMAL'
           ELSE 'ACIMA_DO_NORMAL'
       END AS classificacao
FROM routes r
LEFT JOIN current_offer c ON c.route_id = r.id
LEFT JOIN stats s ON s.route_id = r.id
LEFT JOIN trend_ref tr ON tr.route_id = r.id
ORDER BY r.origin_iata, r.destination_iata;

-- 3) Bônus: ofertas da última coleta por rota (quem está mais barato hoje) -------
WITH latest AS (
    SELECT o.route_id, MAX(o.observed_date) AS latest_date
    FROM price_observations o
    GROUP BY o.route_id
)
SELECT r.origin_iata || '→' || r.destination_iata AS rota,
       o.observed_date AS data_coleta,
       a.name AS companhia,
       o.flight_number AS voo,
       ROUND(o.price_cents / 100.0, 2) AS preco_brl,
       ROUND(((o.price_cents - MIN(o.price_cents) OVER (PARTITION BY o.route_id, o.observed_date))
              * 100.0 / MIN(o.price_cents) OVER (PARTITION BY o.route_id, o.observed_date))::numeric, 1) AS diferenca_vs_menor_pct
FROM price_observations o
JOIN routes r ON r.id = o.route_id
JOIN airlines a ON a.id = o.airline_id
JOIN latest l ON l.route_id = o.route_id AND l.latest_date = o.observed_date
ORDER BY r.origin_iata, r.destination_iata, o.price_cents;
