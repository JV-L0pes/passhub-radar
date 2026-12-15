package br.com.passhub.radar.application.port.out;

import java.util.List;
import java.util.Map;

import br.com.passhub.radar.domain.model.PriceObservation;

public interface PriceObservationRepository {

	List<PriceObservation> findByTripId(long tripId);

	Map<Long, List<PriceObservation>> findAllGroupedByTripId();

	PriceObservation save(long tripId, PriceObservation observation);
}
