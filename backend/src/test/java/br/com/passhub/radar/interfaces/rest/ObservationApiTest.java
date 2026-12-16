package br.com.passhub.radar.interfaces.rest;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestClientResponseException;

import br.com.passhub.radar.interfaces.rest.dto.RouteRadarFixtures.RouteDetailDto;

class ObservationApiTest extends AbstractApiIT {

	record ObservationCreatedDto(
			Long id,
			long routeId,
			LocalDate observedDate,
			String airline,
			String flightNumber,
			long priceCents,
			String currency,
			String source) {
	}

	private ResponseEntity<ObservationCreatedDto> postObservation(long routeId, Map<String, Object> body) {
		return rest.post()
				.uri("/api/routes/{id}/observations", routeId)
				.contentType(MediaType.APPLICATION_JSON)
				.body(body)
				.retrieve()
				.toEntity(ObservationCreatedDto.class);
	}

	private RouteDetailDto getRoute(long routeId) {
		return rest.get().uri("/api/routes/{id}", routeId).retrieve().body(RouteDetailDto.class);
	}

	@Test
	void recordsObservationAndItBecomesTheCheapestOfferOfTheLatestDate() {
		createScenario(9001, "AAA", "BBB", BASE_DATE, 25000);
		LocalDate newDate = BASE_DATE.plusDays(1);

		ResponseEntity<ObservationCreatedDto> response = postObservation(9001,
				Map.of("observedDate", newDate.toString(), "airline", " Cia Nova ", "flightNumber", "nv1234",
						"priceCents", 17500));

		assertEquals(201, response.getStatusCode().value());
		assertNotNull(response.getHeaders().getLocation());
		assertTrue(response.getHeaders().getLocation().getPath().endsWith("/api/routes/9001"));
		ObservationCreatedDto created = response.getBody();
		assertNotNull(created);
		assertNotNull(created.id());
		assertEquals(9001, created.routeId());
		assertEquals(newDate, created.observedDate());
		assertEquals("Cia Nova", created.airline());
		assertEquals("NV1234", created.flightNumber());
		assertEquals(17500, created.priceCents());
		assertEquals("BRL", created.currency());
		assertEquals("manual", created.source());

		RouteDetailDto detail = getRoute(9001);
		assertEquals("GOOD_PRICE", detail.classification());
		assertEquals(17500, detail.current().priceCents());
		assertEquals("Cia Nova", detail.current().airline());
		assertEquals("NV1234", detail.current().flightNumber());
		assertEquals(newDate, detail.current().observedDate());
		assertEquals(19, detail.offersCount());
		assertEquals(18, detail.history().size());
		assertEquals(17, detail.statistics().sampleSize());
		assertEquals(1, detail.latestOffers().size());
		assertEquals("Cia Nova", detail.latestOffers().getFirst().airline());
	}

	@Test
	void rejectsDuplicateOfferWithConflict() {
		insertRoute(9001, "AAA", "BBB");
		insertOffer(9001, "Cia Unica", "UN100", BASE_DATE, 20000);

		RestClientResponseException error = assertThrows(RestClientResponseException.class,
				() -> postObservation(9001, Map.of("observedDate", BASE_DATE.toString(), "airline", "Cia Unica",
						"flightNumber", "UN100", "priceCents", 25000)));

		assertEquals(409, error.getStatusCode().value());
		assertTrue(error.getResponseHeaders().getContentType().isCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
		assertTrue(error.getResponseBodyAsString().contains("Oferta já registrada"));
		assertTrue(error.getResponseBodyAsString().contains("Já existe uma cotação"));

		RestClientResponseException caseInsensitiveDuplicate = assertThrows(RestClientResponseException.class,
				() -> postObservation(9001, Map.of("observedDate", BASE_DATE.toString(), "airline", "Cia Unica",
						"flightNumber", "un100", "priceCents", 26000)));
		assertEquals(409, caseInsensitiveDuplicate.getStatusCode().value());
	}

	@Test
	void rejectsNonPositivePrice() {
		insertRoute(9001, "AAA", "BBB");
		insertOffer(9001, "Cia Unica", "UN100", BASE_DATE, 20000);

		for (long invalidPrice : new long[] { 0L, -100L }) {
			RestClientResponseException error = assertThrows(RestClientResponseException.class,
					() -> postObservation(9001, Map.of("observedDate", BASE_DATE.plusDays(1).toString(),
							"airline", "Cia Unica", "flightNumber", "UN101", "priceCents", invalidPrice)));

			assertEquals(400, error.getStatusCode().value());
			assertTrue(error.getResponseHeaders().getContentType().isCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
			assertTrue(error.getResponseBodyAsString().contains("priceCents"));
		}
	}

	@Test
	void rejectsMissingAndInvalidFields() {
		insertRoute(9001, "AAA", "BBB");
		insertOffer(9001, "Cia Unica", "UN100", BASE_DATE, 20000);

		RestClientResponseException missingDate = assertThrows(RestClientResponseException.class,
				() -> postObservation(9001, Map.of("airline", "Cia Unica", "flightNumber", "UN101",
						"priceCents", 20000)));
		assertEquals(400, missingDate.getStatusCode().value());
		assertTrue(missingDate.getResponseBodyAsString().contains("observedDate"));

		RestClientResponseException blankAirline = assertThrows(RestClientResponseException.class,
				() -> postObservation(9001, Map.of("observedDate", BASE_DATE.toString(), "airline", " ",
						"flightNumber", "UN101", "priceCents", 20000)));
		assertEquals(400, blankAirline.getStatusCode().value());
		assertTrue(blankAirline.getResponseBodyAsString().contains("airline"));

		RestClientResponseException invalidFlight = assertThrows(RestClientResponseException.class,
				() -> postObservation(9001, Map.of("observedDate", BASE_DATE.toString(), "airline", "Cia Unica",
						"flightNumber", "!!", "priceCents", 20000)));
		assertEquals(400, invalidFlight.getStatusCode().value());
		assertTrue(invalidFlight.getResponseBodyAsString().contains("flightNumber"));

		RestClientResponseException invalidDateFormat = assertThrows(RestClientResponseException.class,
				() -> postObservation(9001, Map.of("observedDate", "15/12/2026", "airline", "Cia Unica",
						"flightNumber", "UN101", "priceCents", 20000)));
		assertEquals(400, invalidDateFormat.getStatusCode().value());
		assertTrue(invalidDateFormat.getResponseBodyAsString().contains("Corpo da requisição inválido"));
	}

	@Test
	void returns404WhenRouteDoesNotExist() {
		RestClientResponseException error = assertThrows(RestClientResponseException.class,
				() -> postObservation(999999, Map.of("observedDate", BASE_DATE.toString(), "airline", "Cia Unica",
						"flightNumber", "UN101", "priceCents", 20000)));

		assertEquals(404, error.getStatusCode().value());
		assertTrue(error.getResponseBodyAsString().contains("999999"));
	}
}
