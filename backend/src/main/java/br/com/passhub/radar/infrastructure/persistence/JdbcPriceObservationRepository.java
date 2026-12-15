package br.com.passhub.radar.infrastructure.persistence;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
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

	private static final String OBSERVATION_COLUMNS = "id, price_cents, currency, observed_at, source";

	private final JdbcClient jdbc;

	public JdbcPriceObservationRepository(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	@Override
	public List<PriceObservation> findByTripId(long tripId) {
		return jdbc.sql("SELECT " + OBSERVATION_COLUMNS
				+ " FROM price_observations WHERE trip_id = :tripId ORDER BY observed_at, id")
				.param("tripId", tripId)
				.query((rs, rowNum) -> mapObservation(rs))
				.list();
	}

	@Override
	public Map<Long, List<PriceObservation>> findAllGroupedByTripId() {
		List<TripObservationRow> rows = jdbc.sql("SELECT trip_id, " + OBSERVATION_COLUMNS
				+ " FROM price_observations ORDER BY trip_id, observed_at, id")
				.query((rs, rowNum) -> new TripObservationRow(rs.getLong("trip_id"), mapObservation(rs)))
				.list();

		Map<Long, List<PriceObservation>> grouped = new LinkedHashMap<>();
		for (TripObservationRow row : rows) {
			grouped.computeIfAbsent(row.tripId(), key -> new ArrayList<>()).add(row.observation());
		}
		return grouped;
	}

	@Override
	public PriceObservation save(long tripId, PriceObservation observation) {
		return jdbc.sql("""
				INSERT INTO price_observations (trip_id, price_cents, currency, observed_at, source)
				VALUES (:tripId, :priceCents, :currency, :observedAt, :source)
				RETURNING id, price_cents, currency, observed_at, source
				""")
				.param("tripId", tripId)
				.param("priceCents", observation.priceCents())
				.param("currency", observation.currency())
				.param("observedAt", OffsetDateTime.ofInstant(observation.observedAt(), ZoneOffset.UTC))
				.param("source", observation.source())
				.query((rs, rowNum) -> mapObservation(rs))
				.single();
	}

	private static PriceObservation mapObservation(ResultSet rs) throws SQLException {
		return new PriceObservation(
				rs.getLong("id"),
				rs.getLong("price_cents"),
				rs.getString("currency"),
				rs.getObject("observed_at", OffsetDateTime.class).toInstant(),
				rs.getString("source"));
	}

	private record TripObservationRow(long tripId, PriceObservation observation) {
	}
}
