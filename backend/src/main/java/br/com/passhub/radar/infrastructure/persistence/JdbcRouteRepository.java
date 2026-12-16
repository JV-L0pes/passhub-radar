package br.com.passhub.radar.infrastructure.persistence;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.util.Optional;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import br.com.passhub.radar.application.port.out.RouteRepository;
import br.com.passhub.radar.domain.model.Route;

@Repository
public class JdbcRouteRepository implements RouteRepository {

	private static final String SELECT_ROUTES = """
			SELECT id, origin_iata, origin_city, destination_iata, destination_city
			FROM routes
			""";

	private final JdbcClient jdbc;

	public JdbcRouteRepository(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	@Override
	public List<Route> findAll() {
		return jdbc.sql(SELECT_ROUTES + " ORDER BY origin_iata, destination_iata, id")
				.query((rs, rowNum) -> mapRoute(rs))
				.list();
	}

	@Override
	public Optional<Route> findById(long id) {
		return jdbc.sql(SELECT_ROUTES + " WHERE id = :id")
				.param("id", id)
				.query((rs, rowNum) -> mapRoute(rs))
				.optional();
	}

	private static Route mapRoute(ResultSet rs) throws SQLException {
		return new Route(
				rs.getLong("id"),
				rs.getString("origin_iata"),
				rs.getString("origin_city"),
				rs.getString("destination_iata"),
				rs.getString("destination_city"));
	}
}
