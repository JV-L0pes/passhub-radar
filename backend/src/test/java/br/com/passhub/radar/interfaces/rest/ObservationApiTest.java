package br.com.passhub.radar.interfaces.rest;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestClientResponseException;

class ObservationApiTest extends AbstractApiIT {

	record ObservationRequest(Long priceCents, Instant observedAt, String source) {
	}

	record ObservationCreatedDto(Long id, long tripId, long priceCents, String currency, Instant observedAt, String source) {
	}

	record StatisticsDto(int sampleSize) {
	}

	record CurrentDto(long priceCents, Instant observedAt) {
	}

	record PricePointDto(Instant observedAt, long priceCents) {
	}

	record TripDetailDto(long tripId, String classification, CurrentDto current, StatisticsDto statistics,
			List<PricePointDto> history) {
	}

	private void createTripWithNormalHistory(long tripId, Instant currentTime) {
		insertRoute(tripId, "CNF", "BSB");
		insertTrip(tripId, tripId, LocalDate.now().plusDays(25));
		seedEvenBaseline(tripId, currentTime, 25000);
	}

	private TripDetailDto getTrip(long tripId) {
		return rest.get().uri("/api/trips/{id}", tripId).retrieve().body(TripDetailDto.class);
	}

	@Test
	void recordsObservationAndItBecomesTheCurrentPrice() {
		Instant now = Instant.now().truncatedTo(ChronoUnit.MICROS);
		createTripWithNormalHistory(9001, now.minus(1, ChronoUnit.MINUTES));
		Instant newTime = now.plus(1, ChronoUnit.MINUTES);

		ResponseEntity<ObservationCreatedDto> response = rest.post()
				.uri("/api/trips/{id}/observations", 9001)
				.contentType(MediaType.APPLICATION_JSON)
				.body(new ObservationRequest(17500L, newTime, "manual"))
				.retrieve()
				.toEntity(ObservationCreatedDto.class);

		assertEquals(201, response.getStatusCode().value());
		assertNotNull(response.getHeaders().getLocation());
		assertTrue(response.getHeaders().getLocation().getPath().endsWith("/api/trips/9001"));
		ObservationCreatedDto created = response.getBody();
		assertNotNull(created);
		assertNotNull(created.id());
		assertEquals(9001, created.tripId());
		assertEquals(17500, created.priceCents());
		assertEquals("BRL", created.currency());
		assertEquals(newTime, created.observedAt());
		assertEquals("manual", created.source());

		TripDetailDto detail = getTrip(9001);
		assertEquals("GOOD_PRICE", detail.classification());
		assertEquals(17500, detail.current().priceCents());
		assertEquals(newTime, detail.current().observedAt());
		assertEquals(18, detail.history().size());
		assertEquals(17, detail.statistics().sampleSize());
	}

	@Test
	void defaultsBlankSourceToManual() {
		Instant now = Instant.now().truncatedTo(ChronoUnit.MICROS);
		createTripWithNormalHistory(9001, now.minus(1, ChronoUnit.MINUTES));

		ResponseEntity<ObservationCreatedDto> response = rest.post()
				.uri("/api/trips/{id}/observations", 9001)
				.contentType(MediaType.APPLICATION_JSON)
				.body(new ObservationRequest(26000L, now, "  "))
				.retrieve()
				.toEntity(ObservationCreatedDto.class);

		assertEquals(201, response.getStatusCode().value());
		assertEquals("manual", response.getBody().source());
	}

	@Test
	void rejectsNonPositivePrice() {
		Instant now = Instant.now().truncatedTo(ChronoUnit.MICROS);
		createTripWithNormalHistory(9001, now.minus(1, ChronoUnit.MINUTES));

		for (long invalidPrice : new long[] { 0L, -100L }) {
			RestClientResponseException error = assertThrows(RestClientResponseException.class,
					() -> rest.post()
							.uri("/api/trips/{id}/observations", 9001)
							.contentType(MediaType.APPLICATION_JSON)
							.body(new ObservationRequest(invalidPrice, now, "test"))
							.retrieve()
							.toBodilessEntity());

			assertEquals(400, error.getStatusCode().value());
			assertTrue(error.getResponseHeaders().getContentType().isCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
			assertTrue(error.getResponseBodyAsString().contains("priceCents"));
		}
	}

	@Test
	void rejectsMissingObservedAt() {
		createTripWithNormalHistory(9001, Instant.now().minus(1, ChronoUnit.MINUTES));

		RestClientResponseException error = assertThrows(RestClientResponseException.class,
				() -> rest.post()
						.uri("/api/trips/{id}/observations", 9001)
						.contentType(MediaType.APPLICATION_JSON)
						.body(new ObservationRequest(20000L, null, "test"))
						.retrieve()
						.toBodilessEntity());

		assertEquals(400, error.getStatusCode().value());
		assertTrue(error.getResponseBodyAsString().contains("observedAt"));
	}

	@Test
	void rejectsSourceLongerThanFortyCharacters() {
		createTripWithNormalHistory(9001, Instant.now().minus(1, ChronoUnit.MINUTES));

		RestClientResponseException error = assertThrows(RestClientResponseException.class,
				() -> rest.post()
						.uri("/api/trips/{id}/observations", 9001)
						.contentType(MediaType.APPLICATION_JSON)
						.body(new ObservationRequest(20000L, Instant.now(), "x".repeat(41)))
						.retrieve()
						.toBodilessEntity());

		assertEquals(400, error.getStatusCode().value());
		assertTrue(error.getResponseBodyAsString().contains("source"));
	}

	@Test
	void returns404WhenTripDoesNotExist() {
		RestClientResponseException error = assertThrows(RestClientResponseException.class,
				() -> rest.post()
						.uri("/api/trips/{id}/observations", 999999)
						.contentType(MediaType.APPLICATION_JSON)
						.body(new ObservationRequest(20000L, Instant.now(), "test"))
						.retrieve()
						.toBodilessEntity());

		assertEquals(404, error.getStatusCode().value());
		assertTrue(error.getResponseBodyAsString().contains("999999"));
	}
}
