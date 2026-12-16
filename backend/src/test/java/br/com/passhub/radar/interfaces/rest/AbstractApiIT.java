package br.com.passhub.radar.interfaces.rest;

import java.time.LocalDate;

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

	static final LocalDate BASE_DATE = LocalDate.of(2026, 12, 15);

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
		jdbc.sql("DELETE FROM airlines WHERE name LIKE 'Cia %'").update();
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

	void insertOffer(long routeId, String airline, String flightNumber, LocalDate observedDate, long priceCents) {
		jdbc.sql("INSERT INTO airlines (name) VALUES (:name) ON CONFLICT (name) DO NOTHING")
				.param("name", airline)
				.update();
		jdbc.sql("""
				INSERT INTO price_observations
				    (route_id, airline_id, flight_number, observed_date, price_cents, currency, source)
				VALUES
				    (:routeId, (SELECT id FROM airlines WHERE name = :airline), :flightNumber, :observedDate, :priceCents, 'BRL', 'test')
				""")
				.param("routeId", routeId)
				.param("airline", airline)
				.param("flightNumber", flightNumber)
				.param("observedDate", observedDate)
				.param("priceCents", priceCents)
				.update();
	}

	void seedEvenBaseline(long routeId, LocalDate currentDate, long currentPriceCents) {
		for (int daysAgo = 16; daysAgo >= 1; daysAgo--) {
			long price = 10000L + (16 - daysAgo) * 2000L;
			insertOffer(routeId, "Cia Base", String.format("BX%04d", daysAgo + 100),
					currentDate.minusDays(daysAgo), price);
		}
		insertOffer(routeId, "Cia Atual", "AT1000", currentDate, currentPriceCents);
		insertOffer(routeId, "Cia Cara", "CR2000", currentDate, currentPriceCents + 5000);
	}

	void createScenario(long routeId, String origin, String destination, LocalDate currentDate,
			long currentPriceCents) {
		insertRoute(routeId, origin, destination);
		seedEvenBaseline(routeId, currentDate, currentPriceCents);
	}
}
