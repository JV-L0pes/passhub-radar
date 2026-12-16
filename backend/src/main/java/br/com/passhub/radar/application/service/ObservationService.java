package br.com.passhub.radar.application.service;

import java.time.LocalDate;
import java.util.Locale;

import org.springframework.stereotype.Service;

import br.com.passhub.radar.application.port.out.PriceObservationRepository;
import br.com.passhub.radar.application.port.out.RouteRepository;
import br.com.passhub.radar.domain.model.PriceObservation;

@Service
public class ObservationService {

	private static final String DEFAULT_CURRENCY = "BRL";

	private static final String DEFAULT_SOURCE = "manual";

	private final RouteRepository routeRepository;

	private final PriceObservationRepository observationRepository;

	public ObservationService(RouteRepository routeRepository,
			PriceObservationRepository observationRepository) {
		this.routeRepository = routeRepository;
		this.observationRepository = observationRepository;
	}

	public PriceObservation record(long routeId, LocalDate observedDate, String airline, String flightNumber,
			long priceCents) {
		routeRepository.findById(routeId).orElseThrow(() -> new RouteNotFoundException(routeId));
		String normalizedAirline = airline.trim();
		String normalizedFlightNumber = flightNumber.trim().toUpperCase(Locale.ROOT);
		if (observationRepository.existsOffer(routeId, observedDate, normalizedFlightNumber, normalizedAirline)) {
			throw new DuplicateObservationException();
		}
		PriceObservation draft = new PriceObservation(null, observedDate, normalizedAirline,
				normalizedFlightNumber, priceCents, DEFAULT_CURRENCY, DEFAULT_SOURCE);
		return observationRepository.save(routeId, draft);
	}
}
