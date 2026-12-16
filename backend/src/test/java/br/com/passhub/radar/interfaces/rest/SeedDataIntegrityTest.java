package br.com.passhub.radar.interfaces.rest;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Map;

import org.junit.jupiter.api.Test;

class SeedDataIntegrityTest extends AbstractApiIT {

	private record RouteTotals(int count, long sumCents, long minCents, long maxCents) {
	}

	@Test
	void seedMatchesCsvTotalsCountsSumsAndPriceExtremes() {
		assertEquals(6L, jdbc.sql("SELECT count(*) FROM routes").query(Long.class).single());
		assertEquals(4L, jdbc.sql("SELECT count(*) FROM airlines").query(Long.class).single());
		assertEquals(1008L, jdbc.sql("SELECT count(*) FROM price_observations").query(Long.class).single());
		assertEquals(61_018_994L,
				jdbc.sql("SELECT sum(price_cents) FROM price_observations").query(Long.class).single());
		assertEquals(1008L, jdbc.sql(
				"SELECT count(DISTINCT (route_id, observed_date, flight_number, airline_id)) FROM price_observations")
				.query(Long.class)
				.single());
		assertEquals(0L, jdbc.sql("""
				SELECT count(*) FROM (
				    SELECT route_id, observed_date, flight_number, airline_id
				    FROM price_observations
				    GROUP BY 1, 2, 3, 4
				    HAVING count(*) > 1
				) duplicated
				""").query(Long.class).single());

		Map<String, RouteTotals> expected = Map.of(
				"GRU-GIG", new RouteTotals(230, 17_381_649L, 57_416L, 101_913L),
				"CNF-SSA", new RouteTotals(78, 6_486_147L, 51_684L, 102_440L),
				"POA-REC", new RouteTotals(156, 10_016_416L, 34_585L, 87_000L),
				"BSB-FOR", new RouteTotals(158, 11_302_009L, 49_755L, 94_019L),
				"GRU-CWB", new RouteTotals(156, 8_740_573L, 36_949L, 72_410L),
				"SSA-GIG", new RouteTotals(230, 7_092_200L, 19_231L, 39_053L));

		for (Map.Entry<String, RouteTotals> entry : expected.entrySet()) {
			String key = entry.getKey();
			RouteTotals actual = jdbc.sql("""
					SELECT count(*) AS offers, sum(o.price_cents) AS total, min(o.price_cents) AS minimum,
					       max(o.price_cents) AS maximum
					FROM price_observations o
					JOIN routes r ON r.id = o.route_id
					WHERE r.origin_iata || '-' || r.destination_iata = :key
					""")
					.param("key", key)
					.query((rs, rowNum) -> new RouteTotals(
							rs.getInt("offers"),
							rs.getLong("total"),
							rs.getLong("minimum"),
							rs.getLong("maximum")))
					.single();
			assertEquals(entry.getValue(), actual, "Totais divergentes para " + key);
		}
	}
}
