package br.com.passhub.radar.interfaces.rest;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.junit.jupiter.api.Test;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.web.client.RestClientResponseException;

import br.com.passhub.radar.interfaces.rest.dto.RouteRadarFixtures.RouteDetailDto;
import br.com.passhub.radar.interfaces.rest.dto.RouteRadarFixtures.RoutePointDto;
import br.com.passhub.radar.interfaces.rest.dto.RouteRadarFixtures.RouteSummaryDto;
import br.com.passhub.radar.interfaces.rest.dto.RouteRadarFixtures.StatisticsDto;

class RouteRadarApiTest extends AbstractApiIT {

	private List<RouteSummaryDto> listRoutes() {
		return rest.get()
				.uri("/api/routes")
				.retrieve()
				.body(new ParameterizedTypeReference<List<RouteSummaryDto>>() {
				});
	}

	private RouteDetailDto getRoute(long routeId) {
		return rest.get().uri("/api/routes/{id}", routeId).retrieve().body(RouteDetailDto.class);
	}

	@Test
	void seedLoadsAllCsvRoutesWithRealData() {
		List<RouteSummaryDto> seedRoutes = listRoutes().stream()
				.filter(route -> route.routeId() < TEST_ID_BASE)
				.toList();

		assertEquals(6, seedRoutes.size());
		assertEquals(1008, seedRoutes.stream().mapToInt(RouteSummaryDto::offersCount).sum());
		Map<String, Long> byClassification = seedRoutes.stream()
				.collect(Collectors.groupingBy(RouteSummaryDto::classification, Collectors.counting()));
		assertEquals(Map.of("GOOD_PRICE", 1L, "ABOVE_NORMAL", 5L), byClassification);
		assertTrue(seedRoutes.stream().allMatch(route -> route.sampleSize() >= 14));
		assertTrue(seedRoutes.stream().allMatch(route -> !route.observedDate().isBefore(LocalDate.of(2026, 12, 12))));
		assertEquals(LocalDate.of(2026, 12, 12), seedRoutes.stream()
				.filter(route -> route.origin().iata().equals("CNF"))
				.findFirst()
				.orElseThrow()
				.observedDate());
		assertEquals(
				List.of("BSB-FOR", "CNF-SSA", "GRU-CWB", "GRU-GIG", "POA-REC", "SSA-GIG"),
				seedRoutes.stream()
						.map(route -> route.origin().iata() + "-" + route.destination().iata())
						.toList());

		RouteSummaryDto gruGig = seedRoutes.stream()
				.filter(route -> route.origin().iata().equals("GRU") && route.destination().iata().equals("GIG"))
				.findFirst()
				.orElseThrow();
		assertEquals(1, gruGig.routeId());
		assertEquals("São Paulo", gruGig.origin().city());
		assertEquals("Rio de Janeiro", gruGig.destination().city());
		assertEquals(79181, gruGig.currentPriceCents());
		assertEquals("BRL", gruGig.currency());
		assertEquals("VoeJá", gruGig.currentAirline());
		assertEquals("VJ4139", gruGig.currentFlightNumber());
		assertEquals(LocalDate.of(2026, 12, 13), gruGig.observedDate());
		assertEquals("ABOVE_NORMAL", gruGig.classification());
		assertEquals(70600L, gruGig.typicalPriceCents());
		assertEquals(65569L, gruGig.lowerBandCents());
		assertEquals(74450L, gruGig.upperBandCents());
		assertEquals(12.2, gruGig.variationFromTypicalPercent());
		assertEquals(89, gruGig.sampleSize());
		assertEquals(14, gruGig.minSamples());
		assertEquals(230, gruGig.offersCount());
		assertEquals(90, gruGig.history().size());
		assertEquals(LocalDate.of(2026, 9, 15), gruGig.history().getFirst().date());
		assertEquals(64307, gruGig.history().getFirst().priceCents());
		assertEquals(LocalDate.of(2026, 12, 13), gruGig.history().getLast().date());
		assertEquals(79181, gruGig.history().getLast().priceCents());

		RouteSummaryDto ssaGig = seedRoutes.stream()
				.filter(route -> route.origin().iata().equals("SSA") && route.destination().iata().equals("GIG"))
				.findFirst()
				.orElseThrow();
		assertEquals(6, ssaGig.routeId());
		assertEquals(26353, ssaGig.currentPriceCents());
		assertEquals("CeuLinhas", ssaGig.currentAirline());
		assertEquals("CL3283", ssaGig.currentFlightNumber());
		assertEquals("GOOD_PRICE", ssaGig.classification());
		assertEquals(29807L, ssaGig.typicalPriceCents());
		assertEquals(27776L, ssaGig.lowerBandCents());
		assertEquals(31547L, ssaGig.upperBandCents());
		assertEquals(-11.6, ssaGig.variationFromTypicalPercent());
		assertEquals(89, ssaGig.sampleSize());
		assertEquals(230, ssaGig.offersCount());
	}

	@Test
	void listsRoutesWithAllFourClassificationsAndSummaryFields() {
		createScenario(9001, "AAA", "BBB", BASE_DATE, 17500);
		createScenario(9002, "AAA", "CCC", BASE_DATE, 25000);
		createScenario(9003, "AAA", "DDD", BASE_DATE, 40001);
		insertRoute(9004, "AAA", "EEE");
		insertOffer(9004, "Cia Atual", "AT1000", BASE_DATE, 30000);

		List<RouteSummaryDto> routes = listRoutes();
		assertTrue(routes.stream().anyMatch(route -> route.routeId() < TEST_ID_BASE));

		List<RouteSummaryDto> ours = routes.stream()
				.filter(route -> route.routeId() >= TEST_ID_BASE)
				.toList();
		assertEquals(4, ours.size());

		RouteSummaryDto good = ours.getFirst();
		assertEquals(9001, good.routeId());
		assertEquals("GOOD_PRICE", good.classification());
		assertEquals(new RoutePointDto("AAA", "Cidade AAA"), good.origin());
		assertEquals(new RoutePointDto("BBB", "Cidade BBB"), good.destination());
		assertEquals(17500, good.currentPriceCents());
		assertEquals("BRL", good.currency());
		assertEquals("Cia Atual", good.currentAirline());
		assertEquals("AT1000", good.currentFlightNumber());
		assertEquals(BASE_DATE, good.observedDate());
		assertEquals(25000L, good.typicalPriceCents());
		assertEquals(17500L, good.lowerBandCents());
		assertEquals(32500L, good.upperBandCents());
		assertEquals(-30.0, good.variationFromTypicalPercent());
		assertEquals(16, good.sampleSize());
		assertEquals(14, good.minSamples());
		assertEquals(18, good.offersCount());

		assertEquals("NORMAL", ours.get(1).classification());
		assertEquals(25000, ours.get(1).currentPriceCents());
		assertEquals(0.0, ours.get(1).variationFromTypicalPercent());

		assertEquals("ABOVE_NORMAL", ours.get(2).classification());
		assertEquals(40001, ours.get(2).currentPriceCents());
		assertEquals(60.0, ours.get(2).variationFromTypicalPercent());

		RouteSummaryDto insufficient = ours.get(3);
		assertEquals("INSUFFICIENT_DATA", insufficient.classification());
		assertNull(insufficient.typicalPriceCents());
		assertNull(insufficient.lowerBandCents());
		assertNull(insufficient.upperBandCents());
		assertNull(insufficient.variationFromTypicalPercent());
		assertEquals(0, insufficient.sampleSize());
		assertEquals(1, insufficient.offersCount());
		assertEquals(30000, insufficient.currentPriceCents());
	}

	@Test
	void returnsRouteDetailWithDailyHistoryStatisticsAndLatestOffers() {
		createScenario(9001, "AAA", "BBB", BASE_DATE, 17500);
		insertOffer(9001, "Cia Velha", "OLD100", BASE_DATE.minusDays(120), 999999);

		RouteDetailDto detail = getRoute(9001);

		assertEquals(9001, detail.routeId());
		assertEquals("GOOD_PRICE", detail.classification());
		assertEquals(90, detail.windowDays());
		assertEquals(14, detail.minSamples());
		assertEquals(19, detail.offersCount());
		assertNotNull(detail.current());
		assertEquals(17500, detail.current().priceCents());
		assertEquals("BRL", detail.current().currency());
		assertEquals("Cia Atual", detail.current().airline());
		assertEquals("AT1000", detail.current().flightNumber());
		assertEquals(BASE_DATE, detail.current().observedDate());
		assertNotNull(detail.statistics());

		StatisticsDto stats = detail.statistics();
		assertEquals(16, stats.sampleSize());
		assertEquals(BASE_DATE.minusDays(16), stats.periodStart());
		assertEquals(BASE_DATE.minusDays(1), stats.periodEnd());
		assertEquals(25000, stats.typicalPriceCents());
		assertEquals(17500, stats.lowerBandCents());
		assertEquals(32500, stats.upperBandCents());
		assertEquals(10000, stats.minPriceCents());
		assertEquals(40000, stats.maxPriceCents());
		assertEquals(25000, stats.averagePriceCents());
		assertEquals(25, stats.positionPercentile());
		assertEquals(-30.0, stats.variationFromTypicalPercent());
		assertEquals("DOWN", stats.trend());
		assertEquals(-37.5, stats.trend7DaysPercent());

		assertEquals(17, detail.history().size());
		assertEquals(BASE_DATE.minusDays(16), detail.history().getFirst().date());
		assertEquals(10000, detail.history().getFirst().priceCents());
		assertEquals(BASE_DATE, detail.history().getLast().date());
		assertEquals(17500, detail.history().getLast().priceCents());
		assertTrue(detail.history().stream().noneMatch(day -> day.priceCents() == 999999));
		for (int i = 1; i < detail.history().size(); i++) {
			assertTrue(detail.history().get(i).date().isAfter(detail.history().get(i - 1).date()));
		}

		assertEquals(2, detail.latestOffers().size());
		assertEquals("Cia Atual", detail.latestOffers().getFirst().airline());
		assertEquals("AT1000", detail.latestOffers().getFirst().flightNumber());
		assertEquals(17500, detail.latestOffers().getFirst().priceCents());
		assertEquals("Cia Cara", detail.latestOffers().get(1).airline());
		assertEquals(22500, detail.latestOffers().get(1).priceCents());
	}

	@Test
	void detailWithInsufficientHistoryHasNullStatisticsAndKeepsDailyHistory() {
		insertRoute(9004, "AAA", "EEE");
		for (int daysAgo = 4; daysAgo >= 1; daysAgo--) {
			insertOffer(9004, "Cia Base", String.format("BX%04d", daysAgo + 100),
					BASE_DATE.minusDays(daysAgo), 45000 + daysAgo * 500L);
		}
		insertOffer(9004, "Cia Atual", "AT1000", BASE_DATE, 45000);

		RouteDetailDto detail = getRoute(9004);

		assertEquals("INSUFFICIENT_DATA", detail.classification());
		assertEquals(90, detail.windowDays());
		assertEquals(14, detail.minSamples());
		assertEquals(5, detail.offersCount());
		assertNull(detail.statistics());
		assertEquals(45000, detail.current().priceCents());
		assertEquals(5, detail.history().size());
		assertEquals(BASE_DATE.minusDays(4), detail.history().getFirst().date());
		assertEquals(1, detail.latestOffers().size());
	}

	@Test
	void returns404WithProblemDetailWhenRouteDoesNotExist() {
		RestClientResponseException error = assertThrows(RestClientResponseException.class,
				() -> getRoute(999999));

		assertEquals(404, error.getStatusCode().value());
		assertTrue(error.getResponseHeaders().getContentType().isCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
		assertTrue(error.getResponseBodyAsString().contains("Rota"));
		assertTrue(error.getResponseBodyAsString().contains("999999"));
	}
}
