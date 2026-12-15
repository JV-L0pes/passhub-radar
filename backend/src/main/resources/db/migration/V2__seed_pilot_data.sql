-- Base sintetica do piloto: dados reais nao estavam disponiveis.
-- Datas sao relativas ao dia da migracao para o radar sempre ter viagens futuras.
-- source = 'pilot-synthetic' identifica cada cotacao gerada.

INSERT INTO routes (id, origin_iata, origin_city, destination_iata, destination_city) VALUES
    (1, 'GRU', 'São Paulo', 'GIG', 'Rio de Janeiro'),
    (2, 'GRU', 'São Paulo', 'SSA', 'Salvador'),
    (3, 'GRU', 'São Paulo', 'REC', 'Recife'),
    (4, 'GRU', 'São Paulo', 'POA', 'Porto Alegre'),
    (5, 'GRU', 'São Paulo', 'FLN', 'Florianópolis'),
    (6, 'GRU', 'São Paulo', 'FOR', 'Fortaleza');

INSERT INTO trips (id, route_id, departure_date) VALUES
    (1, 1, CURRENT_DATE + 34),
    (2, 2, CURRENT_DATE + 52),
    (3, 3, CURRENT_DATE + 45),
    (4, 4, CURRENT_DATE + 87),
    (5, 6, CURRENT_DATE + 59),
    (6, 5, CURRENT_DATE + 24);

WITH params(trip_id, typical_cents, wave_amplitude, phase_days, wave_period_days, noise_amplitude, baseline_days) AS (
    VALUES
        (1, 42000, 0.09, 4, 28, 0.02, 74),
        (2, 69000, 0.08, 11, 35, 0.02, 74),
        (3, 78000, 0.07, 2, 30, 0.02, 74),
        (4, 45000, 0.08, 9, 28, 0.02, 74),
        (5, 88000, 0.07, 6, 31, 0.02, 74),
        (6, 38000, 0.05, 0, 28, 0.01, 4)
)
INSERT INTO price_observations (trip_id, price_cents, currency, observed_at, source)
SELECT
    p.trip_id,
    round((
        p.typical_cents * (
            1
            + p.wave_amplitude * sin((gs.day_index + p.phase_days) * 2 * pi() / p.wave_period_days)
            + p.noise_amplitude * (
                ((('x' || substr(md5(p.trip_id::text || ':' || gs.day_index::text), 1, 8))::bit(32)::int & 255) - 128)
                / 128.0
            )
        )
    )::numeric)::bigint,
    'BRL',
    ((CURRENT_DATE - (p.baseline_days - gs.day_index))::timestamp + interval '12 hours') AT TIME ZONE 'UTC',
    'pilot-synthetic'
FROM params p
CROSS JOIN LATERAL generate_series(0, p.baseline_days - 1) AS gs(day_index);

INSERT INTO price_observations (trip_id, price_cents, currency, observed_at, source) VALUES
    (1, 32990, 'BRL', (CURRENT_DATE::timestamp + interval '12 hours') AT TIME ZONE 'UTC', 'pilot-synthetic'),
    (2, 59990, 'BRL', (CURRENT_DATE::timestamp + interval '12 hours') AT TIME ZONE 'UTC', 'pilot-synthetic'),
    (3, 76990, 'BRL', (CURRENT_DATE::timestamp + interval '12 hours') AT TIME ZONE 'UTC', 'pilot-synthetic'),
    (4, 45990, 'BRL', (CURRENT_DATE::timestamp + interval '12 hours') AT TIME ZONE 'UTC', 'pilot-synthetic'),
    (5, 112990, 'BRL', (CURRENT_DATE::timestamp + interval '12 hours') AT TIME ZONE 'UTC', 'pilot-synthetic'),
    (6, 44990, 'BRL', (CURRENT_DATE::timestamp + interval '12 hours') AT TIME ZONE 'UTC', 'pilot-synthetic');

SELECT setval(pg_get_serial_sequence('routes', 'id'), (SELECT max(id) FROM routes));
SELECT setval(pg_get_serial_sequence('trips', 'id'), (SELECT max(id) FROM trips));
SELECT setval(pg_get_serial_sequence('price_observations', 'id'), (SELECT max(id) FROM price_observations));
