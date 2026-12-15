package br.com.passhub.radar.interfaces.rest;

import java.time.Instant;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.client.RestClient;

import br.com.passhub.radar.TestcontainersConfiguration;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Import(TestcontainersConfiguration.class)
abstract class AbstractApiIT {

	static final long TEST_ID_BASE = 9000L;

	@LocalServerPort
	int port;

	@Autowired
	JdbcClient jdbc;

	RestClient rest;

	@BeforeEach
	void cleanBeforeAndSetUpClient() {
		rest = RestClient.builder().baseUrl("http://localhost:" + port).build();
		cleanup();
	}

	@AfterEach
	void cleanup() {
		jdbc.sql("DELETE FROM routes WHERE id >= :base").param("base", TEST_ID_BASE).update();
	}

	void insertRoute(long id, String origin, String destination) {
		jdbc.sql("""
				INSERT INTO routes (id, origin_iata, origin_city, destination_iata, destination_city)
				VALUES (:id, :origin, :originCity, :destination, :destinationCity)
				""")
				.param("id", id)
				.param("origin", origin)
				.param("originCity", "Cidade " + origin)
				.param("destination", destination)
				.param("destinationCity", "Cidade " + destination)
				.update();
	}

	void insertTrip(long tripId, long routeId, LocalDate departureDate) {
		jdbc.sql("INSERT INTO trips (id, route_id, departure_date) VALUES (:id, :routeId, :departureDate)")
				.param("id", tripId)
				.param("routeId", routeId)
				.param("departureDate", departureDate)
				.update();
	}

	void insertObservation(long tripId, long priceCents, Instant observedAt) {
		jdbc.sql("""
				INSERT INTO price_observations (trip_id, price_cents, currency, observed_at, source)
				VALUES (:tripId, :priceCents, 'BRL', :observedAt, 'test')
				""")
				.param("tripId", tripId)
				.param("priceCents", priceCents)
				.param("observedAt", OffsetDateTime.ofInstant(observedAt, ZoneOffset.UTC))
				.update();
	}

	void seedEvenBaseline(long tripId, Instant currentTime, long currentPriceCents) {
		for (int daysAgo = 16; daysAgo >= 1; daysAgo--) {
			long price = 10000L + (16 - daysAgo) * 2000L;
			insertObservation(tripId, price, currentTime.minus(daysAgo, ChronoUnit.DAYS));
		}
		insertObservation(tripId, currentPriceCents, currentTime);
	}

	void createScenario(long routeId, long tripId, String origin, String destination, LocalDate departureDate,
			Instant currentTime, long currentPriceCents) {
		insertRoute(routeId, origin, destination);
		insertTrip(tripId, routeId, departureDate);
		seedEvenBaseline(tripId, currentTime, currentPriceCents);
	}
}
