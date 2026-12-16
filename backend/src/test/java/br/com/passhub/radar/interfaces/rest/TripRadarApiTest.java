package br.com.passhub.radar.interfaces.rest;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.junit.jupiter.api.Test;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.web.client.RestClientResponseException;

class TripRadarApiTest extends AbstractApiIT {

	record RouteDto(String iata, String city) {
	}

	record TripSummaryDto(
			long tripId,
			RouteDto origin,
			RouteDto destination,
			LocalDate departureDate,
			String departureWeekday,
			long daysUntilDeparture,
			long currentPriceCents,
			String currency,
			Instant observedAt,
			String classification,
			Long typicalPriceCents,
			Long lowerBandCents,
			Long upperBandCents,
			Double variationFromTypicalPercent,
			int sampleSize,
			int minSamples) {
	}

	record StatisticsDto(
			int sampleSize,
			Instant periodStart,
			Instant periodEnd,
			long typicalPriceCents,
			long lowerBandCents,
			long upperBandCents,
			long minPriceCents,
			long maxPriceCents,
			long averagePriceCents,
			int positionPercentile,
			double variationFromTypicalPercent,
			String trend,
			Double trend7DaysPercent) {
	}

	record CurrentDto(long priceCents, String currency, Instant observedAt) {
	}

	record PricePointDto(Instant observedAt, long priceCents) {
	}

	record TripDetailDto(
			long tripId,
			RouteDto origin,
			RouteDto destination,
			LocalDate departureDate,
			String departureWeekday,
			long daysUntilDeparture,
			CurrentDto current,
			String classification,
			int windowDays,
			int minSamples,
			StatisticsDto statistics,
			List<PricePointDto> history) {
	}

	private List<TripSummaryDto> listTrips() {
		return rest.get()
				.uri("/api/trips")
				.retrieve()
				.body(new ParameterizedTypeReference<List<TripSummaryDto>>() {
				});
	}

	private TripDetailDto getTrip(long tripId) {
		return rest.get().uri("/api/trips/{id}", tripId).retrieve().body(TripDetailDto.class);
	}

	@Test
	void seedProvidesSixTripsCoveringAllFourClassifications() {
		List<TripSummaryDto> seedTrips = listTrips().stream()
				.filter(trip -> trip.tripId() < TEST_ID_BASE)
				.toList();

		assertEquals(6, seedTrips.size());
		Set<String> classifications = seedTrips.stream()
				.map(TripSummaryDto::classification)
				.collect(Collectors.toSet());
		assertEquals(Set.of("GOOD_PRICE", "NORMAL", "ABOVE_NORMAL", "INSUFFICIENT_DATA"), classifications);
		assertTrue(seedTrips.stream().allMatch(trip -> trip.sampleSize() > 0));
		assertTrue(seedTrips.stream().allMatch(trip -> "BRL".equals(trip.currency())));
		assertTrue(seedTrips.stream().allMatch(trip -> trip.daysUntilDeparture() > 0));
	}

	@Test
	void listsTripsWithAllFourClassificationsAndSummaryFields() {
		Instant now = Instant.now().truncatedTo(ChronoUnit.MICROS);
		LocalDate today = LocalDate.now();
		createScenario(9001, 9001, "GRU", "LIS", today.plusDays(30), now, 17500);
		createScenario(9002, 9002, "GRU", "MAD", today.plusDays(40), now, 25000);
		createScenario(9003, 9003, "GRU", "FCO", today.plusDays(50), now, 40001);

		insertRoute(9004, "GRU", "CDG");
		insertTrip(9004, 9004, today.plusDays(60));
		insertObservation(9004, 30000, now);

		List<TripSummaryDto> trips = listTrips();

		assertTrue(trips.stream().anyMatch(t -> t.tripId() < TEST_ID_BASE), "seed trips should be listed");

		List<TripSummaryDto> ours = trips.stream()
				.filter(trip -> trip.tripId() >= TEST_ID_BASE)
				.sorted(Comparator.comparingLong(TripSummaryDto::tripId))
				.toList();
		assertEquals(4, ours.size());

		TripSummaryDto good = ours.get(0);
		assertEquals("GOOD_PRICE", good.classification());
		assertEquals("GRU", good.origin().iata());
		assertEquals("Cidade GRU", good.origin().city());
		assertEquals("LIS", good.destination().iata());
		assertEquals(17500, good.currentPriceCents());
		assertEquals("BRL", good.currency());
		assertEquals(25000L, good.typicalPriceCents());
		assertEquals(17500L, good.lowerBandCents());
		assertEquals(32500L, good.upperBandCents());
		assertEquals(-30.0, good.variationFromTypicalPercent());
		assertEquals(16, good.sampleSize());
		assertEquals(14, good.minSamples());
		assertEquals(ChronoUnit.DAYS.between(today, today.plusDays(30)), good.daysUntilDeparture());
		assertEquals(today.plusDays(30).getDayOfWeek().name(), good.departureWeekday());
		assertNotNull(good.observedAt());
		assertEquals(now, good.observedAt());

		assertEquals("NORMAL", ours.get(1).classification());
		assertEquals("ABOVE_NORMAL", ours.get(2).classification());

		TripSummaryDto insufficient = ours.get(3);
		assertEquals("INSUFFICIENT_DATA", insufficient.classification());
		assertNull(insufficient.typicalPriceCents());
		assertNull(insufficient.lowerBandCents());
		assertNull(insufficient.upperBandCents());
		assertNull(insufficient.variationFromTypicalPercent());
		assertEquals(0, insufficient.sampleSize());
		assertEquals(30000, insufficient.currentPriceCents());
	}

	@Test
	void returnsTripRadarDetailWithStatisticsAndChronologicalHistory() {
		Instant now = Instant.now().truncatedTo(ChronoUnit.MICROS);
		LocalDate today = LocalDate.now();
		createScenario(9001, 9001, "GRU", "LIS", today.plusDays(30), now, 17500);
		insertObservation(9001, 999999, now.minus(120, ChronoUnit.DAYS));

		TripDetailDto detail = getTrip(9001);

		assertEquals(9001, detail.tripId());
		assertEquals("GOOD_PRICE", detail.classification());
		assertEquals(17500, detail.current().priceCents());
		assertEquals("BRL", detail.current().currency());
		assertEquals(now, detail.current().observedAt());
		assertNotNull(detail.statistics());

		assertEquals(90, detail.windowDays());
		assertEquals(14, detail.minSamples());
		StatisticsDto stats = detail.statistics();
		assertEquals(16, stats.sampleSize());
		assertNotNull(stats.periodStart());
		assertNotNull(stats.periodEnd());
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
		assertEquals(now.minus(16, ChronoUnit.DAYS), detail.history().getFirst().observedAt());
		assertEquals(10000, detail.history().getFirst().priceCents());
		assertEquals(now, detail.history().getLast().observedAt());
		assertEquals(17500, detail.history().getLast().priceCents());
		assertFalse(detail.history().stream().anyMatch(point -> point.priceCents() == 999999));
		for (int i = 1; i < detail.history().size(); i++) {
			assertFalse(detail.history().get(i).observedAt().isBefore(detail.history().get(i - 1).observedAt()));
		}
	}

	@Test
	void detailWithInsufficientHistoryHasNullStatisticsAndKeepsHistory() {
		Instant now = Instant.now().truncatedTo(ChronoUnit.MICROS);
		LocalDate today = LocalDate.now();
		insertRoute(9001, "GRU", "AMS");
		insertTrip(9001, 9001, today.plusDays(20));
		insertObservation(9001, 50000, now.minus(3, ChronoUnit.DAYS));
		insertObservation(9001, 48000, now.minus(2, ChronoUnit.DAYS));
		insertObservation(9001, 47000, now.minus(1, ChronoUnit.DAYS));
		insertObservation(9001, 46000, now);

		TripDetailDto detail = getTrip(9001);

		assertEquals("INSUFFICIENT_DATA", detail.classification());
		assertEquals(90, detail.windowDays());
		assertEquals(14, detail.minSamples());
		assertNull(detail.statistics());
		assertEquals(46000, detail.current().priceCents());
		assertEquals(4, detail.history().size());
	}

	@Test
	void returns404WithProblemDetailWhenTripDoesNotExist() {
		RestClientResponseException error = assertThrows(RestClientResponseException.class,
				() -> getTrip(999999));

		assertEquals(404, error.getStatusCode().value());
		assertTrue(error.getResponseHeaders().getContentType().isCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
		assertTrue(error.getResponseBodyAsString().contains("Viagem"));
		assertTrue(error.getResponseBodyAsString().contains("999999"));
	}
}
