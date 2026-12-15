package br.com.passhub.radar.application.service;

import java.time.Instant;

import org.springframework.stereotype.Service;

import br.com.passhub.radar.application.port.out.PriceObservationRepository;
import br.com.passhub.radar.application.port.out.TripRepository;
import br.com.passhub.radar.domain.model.PriceObservation;

@Service
public class ObservationService {

	private static final String DEFAULT_CURRENCY = "BRL";

	private static final String DEFAULT_SOURCE = "manual";

	private final TripRepository tripRepository;

	private final PriceObservationRepository observationRepository;

	public ObservationService(TripRepository tripRepository, PriceObservationRepository observationRepository) {
		this.tripRepository = tripRepository;
		this.observationRepository = observationRepository;
	}

	public PriceObservation record(long tripId, long priceCents, Instant observedAt, String source) {
		tripRepository.findById(tripId).orElseThrow(() -> new TripNotFoundException(tripId));
		String effectiveSource = (source == null || source.isBlank()) ? DEFAULT_SOURCE : source.trim();
		PriceObservation draft = new PriceObservation(null, priceCents, DEFAULT_CURRENCY, observedAt,
				effectiveSource);
		return observationRepository.save(tripId, draft);
	}
}
