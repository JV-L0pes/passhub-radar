package br.com.passhub.radar.infrastructure.persistence;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import br.com.passhub.radar.application.port.out.PriceObservationRepository;
import br.com.passhub.radar.domain.model.PriceObservation;

@Repository
public class JdbcPriceObservationRepository implements PriceObservationRepository {

	private static final String OBSERVATION_SELECT = """
			SELECT o.id, o.observed_date, a.name AS airline, o.flight_number, o.price_cents, o.currency, o.source
			FROM price_observations o
			JOIN airlines a ON a.id = o.airline_id
			""";

	private static final String OBSERVATION_ORDER = " ORDER BY o.observed_date, o.price_cents, o.flight_number, a.name";

	private final JdbcClient jdbc;

	public JdbcPriceObservationRepository(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	@Override
	public List<PriceObservation> findByRouteId(long routeId) {
		return jdbc.sql(OBSERVATION_SELECT + " WHERE o.route_id = :routeId" + OBSERVATION_ORDER)
				.param("routeId", routeId)
				.query((rs, rowNum) -> mapObservation(rs))
				.list();
	}

	@Override
	public Map<Long, List<PriceObservation>> findAllGroupedByRouteId() {
		List<RouteObservationRow> rows = jdbc.sql(
				"SELECT o.route_id, o.id, o.observed_date, a.name AS airline, o.flight_number, o.price_cents, o.currency, o.source"
						+ " FROM price_observations o JOIN airlines a ON a.id = o.airline_id"
						+ " ORDER BY o.route_id, o.observed_date, o.price_cents, o.flight_number, a.name")
				.query((rs, rowNum) -> new RouteObservationRow(rs.getLong("route_id"), mapObservation(rs)))
				.list();

		Map<Long, List<PriceObservation>> grouped = new LinkedHashMap<>();
		for (RouteObservationRow row : rows) {
			grouped.computeIfAbsent(row.routeId(), key -> new ArrayList<>()).add(row.observation());
		}
		return grouped;
	}

	@Override
	public boolean existsOffer(long routeId, LocalDate observedDate, String flightNumber, String airline) {
		return jdbc.sql("""
				SELECT EXISTS (
				    SELECT 1
				    FROM price_observations o
				    JOIN airlines a ON a.id = o.airline_id
				    WHERE o.route_id = :routeId
				      AND o.observed_date = :observedDate
				      AND o.flight_number = :flightNumber
				      AND a.name = :airline
				)
				""")
				.param("routeId", routeId)
				.param("observedDate", observedDate)
				.param("flightNumber", flightNumber)
				.param("airline", airline)
				.query(Boolean.class)
				.single();
	}

	@Override
	public PriceObservation save(long routeId, PriceObservation observation) {
		long airlineId = findOrCreateAirline(observation.airline());
		return jdbc.sql("""
				INSERT INTO price_observations (route_id, airline_id, flight_number, observed_date, price_cents, currency, source)
				VALUES (:routeId, :airlineId, :flightNumber, :observedDate, :priceCents, :currency, :source)
				RETURNING id, observed_date, flight_number, price_cents, currency, source
				""")
				.param("routeId", routeId)
				.param("airlineId", airlineId)
				.param("flightNumber", observation.flightNumber())
				.param("observedDate", observation.observedDate())
				.param("priceCents", observation.priceCents())
				.param("currency", observation.currency())
				.param("source", observation.source())
				.query((rs, rowNum) -> new PriceObservation(
						rs.getLong("id"),
						rs.getObject("observed_date", LocalDate.class),
						observation.airline(),
						rs.getString("flight_number"),
						rs.getLong("price_cents"),
						rs.getString("currency"),
						rs.getString("source")))
				.single();
	}

	private long findOrCreateAirline(String airline) {
		return jdbc.sql("SELECT id FROM airlines WHERE name = :name")
				.param("name", airline)
				.query(Long.class)
				.optional()
				.orElseGet(() -> jdbc.sql("INSERT INTO airlines (name) VALUES (:name) RETURNING id")
						.param("name", airline)
						.query(Long.class)
						.single());
	}

	private static PriceObservation mapObservation(ResultSet rs) throws SQLException {
		return new PriceObservation(
				rs.getLong("id"),
				rs.getObject("observed_date", LocalDate.class),
				rs.getString("airline"),
				rs.getString("flight_number"),
				rs.getLong("price_cents"),
				rs.getString("currency"),
				rs.getString("source"));
	}

	private record RouteObservationRow(long routeId, PriceObservation observation) {
	}
}
