package br.com.passhub.radar.application.port.out;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import br.com.passhub.radar.domain.model.PriceObservation;

public interface PriceObservationRepository {

	List<PriceObservation> findByRouteId(long routeId);

	Map<Long, List<PriceObservation>> findAllGroupedByRouteId();

	boolean existsOffer(long routeId, LocalDate observedDate, String flightNumber, String airline);

	PriceObservation save(long routeId, PriceObservation observation);
}
