package br.com.passhub.radar.interfaces.rest;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.junit.jupiter.api.Test;

import br.com.passhub.radar.interfaces.rest.dto.InsightsResponse;
import br.com.passhub.radar.interfaces.rest.dto.InsightsResponse.AirlineRouteStatsResponse;
import br.com.passhub.radar.interfaces.rest.dto.InsightsResponse.RouteAirlinesResponse;
import br.com.passhub.radar.interfaces.rest.dto.InsightsResponse.WeekdayIndexResponse;

class InsightsApiTest extends AbstractApiIT {

	@Test
	void computesAirlineAveragesAndCheapestFrequencyPerRouteFromSeed() {
		InsightsResponse insights = rest.get().uri("/api/insights").retrieve().body(InsightsResponse.class);

		assertNotNull(insights);
		assertEquals(6, insights.routeAirlines().size());

		RouteAirlinesResponse gruGig = insights.routeAirlines().stream()
				.filter(route -> route.originIata().equals("GRU") && route.destinationIata().equals("GIG"))
				.findFirst()
				.orElseThrow();
		assertEquals(1, gruGig.routeId());
		assertEquals(3, gruGig.airlines().size());

		AirlineRouteStatsResponse voeJa = gruGig.airlines().getFirst();
		assertEquals("VoeJá", voeJa.airline());
		assertEquals(78, voeJa.offersCount());
		assertEquals(70119, voeJa.averagePriceCents());
		assertEquals(68, voeJa.cheapestDays());
		assertTrue(voeJa.cheapest());

		AirlineRouteStatsResponse ceuLinhas = gruGig.airlines().get(1);
		assertEquals("CeuLinhas", ceuLinhas.airline());
		assertEquals(72, ceuLinhas.offersCount());
		assertEquals(74696, ceuLinhas.averagePriceCents());
		assertEquals(18, ceuLinhas.cheapestDays());
		assertEquals(false, ceuLinhas.cheapest());

		AirlineRouteStatsResponse aeroSul = gruGig.airlines().get(2);
		assertEquals("AeroSul", aeroSul.airline());
		assertEquals(80, aeroSul.offersCount());
		assertEquals(81679, aeroSul.averagePriceCents());
		assertEquals(4, aeroSul.cheapestDays());

		RouteAirlinesResponse cnfSsa = insights.routeAirlines().stream()
				.filter(route -> route.originIata().equals("CNF"))
				.findFirst()
				.orElseThrow();
		assertEquals(1, cnfSsa.airlines().size());
		assertEquals("AeroSul", cnfSsa.airlines().getFirst().airline());
		assertEquals(83156, cnfSsa.airlines().getFirst().averagePriceCents());
		assertEquals(78, cnfSsa.airlines().getFirst().cheapestDays());
		assertTrue(cnfSsa.airlines().getFirst().cheapest());

		RouteAirlinesResponse ssaGig = insights.routeAirlines().stream()
				.filter(route -> route.originIata().equals("SSA"))
				.findFirst()
				.orElseThrow();
		assertEquals("VoeJá", ssaGig.airlines().getFirst().airline());
		assertEquals(49, ssaGig.airlines().getFirst().cheapestDays());
		assertTrue(ssaGig.airlines().getFirst().cheapest());
	}

	@Test
	void computesWeekdayIndexNormalizedPerRouteFromSeed() {
		InsightsResponse insights = rest.get().uri("/api/insights").retrieve().body(InsightsResponse.class);

		assertEquals(7, insights.weekdayPattern().size());
		assertEquals(
				List.of("MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"),
				insights.weekdayPattern().stream().map(WeekdayIndexResponse::weekday).toList());
		Map<String, Double> byWeekday = insights.weekdayPattern().stream()
				.collect(Collectors.toMap(WeekdayIndexResponse::weekday, WeekdayIndexResponse::indexPercent));

		assertEquals(94.8, byWeekday.get("MONDAY"));
		assertEquals(94.4, byWeekday.get("TUESDAY"));
		assertEquals(94.7, byWeekday.get("WEDNESDAY"));
		assertEquals(94.3, byWeekday.get("THURSDAY"));
		assertEquals(107.2, byWeekday.get("FRIDAY"));
		assertEquals(107.4, byWeekday.get("SATURDAY"));
		assertEquals(106.8, byWeekday.get("SUNDAY"));
	}
}
