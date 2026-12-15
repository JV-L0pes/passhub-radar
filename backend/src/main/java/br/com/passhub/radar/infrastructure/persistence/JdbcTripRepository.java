package br.com.passhub.radar.infrastructure.persistence;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import br.com.passhub.radar.application.port.out.TripRepository;
import br.com.passhub.radar.domain.model.Route;
import br.com.passhub.radar.domain.model.Trip;

@Repository
public class JdbcTripRepository implements TripRepository {

	private static final String SELECT_TRIPS = """
			SELECT t.id AS trip_id, t.departure_date,
			       r.id AS route_id, r.origin_iata, r.origin_city, r.destination_iata, r.destination_city
			FROM trips t
			JOIN routes r ON r.id = t.route_id
			""";

	private final JdbcClient jdbc;

	public JdbcTripRepository(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	@Override
	public List<Trip> findAll() {
		return jdbc.sql(SELECT_TRIPS + " ORDER BY t.departure_date, r.origin_iata, r.destination_iata, t.id")
				.query((rs, rowNum) -> mapTrip(rs))
				.list();
	}

	@Override
	public Optional<Trip> findById(long id) {
		return jdbc.sql(SELECT_TRIPS + " WHERE t.id = :id")
				.param("id", id)
				.query((rs, rowNum) -> mapTrip(rs))
				.optional();
	}

	private static Trip mapTrip(ResultSet rs) throws SQLException {
		Route route = new Route(
				rs.getLong("route_id"),
				rs.getString("origin_iata"),
				rs.getString("origin_city"),
				rs.getString("destination_iata"),
				rs.getString("destination_city"));
		return new Trip(
				rs.getLong("trip_id"),
				route,
				rs.getObject("departure_date", LocalDate.class));
	}
}
