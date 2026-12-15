package br.com.passhub.radar.application.service;

import java.time.Clock;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import br.com.passhub.radar.application.port.out.PriceObservationRepository;
import br.com.passhub.radar.application.port.out.TripRepository;
import br.com.passhub.radar.application.view.TripRadar;
import br.com.passhub.radar.domain.model.PriceObservation;
import br.com.passhub.radar.domain.model.Trip;
import br.com.passhub.radar.domain.service.PriceRadarAnalyzer;

@Service
public class RadarQueryService {

	private static final Comparator<TripRadar> RADAR_ORDER = Comparator
			.comparing((TripRadar radar) -> radar.trip().departureDate())
			.thenComparing(radar -> radar.trip().route().originIata())
			.thenComparing(radar -> radar.trip().route().destinationIata())
			.thenComparing(radar -> radar.trip().id());

	private final TripRepository tripRepository;

	private final PriceObservationRepository observationRepository;

	private final Clock clock;

	public RadarQueryService(TripRepository tripRepository, PriceObservationRepository observationRepository,
			Clock clock) {
		this.tripRepository = tripRepository;
		this.observationRepository = observationRepository;
		this.clock = clock;
	}

	public List<TripRadar> listAll() {
		LocalDate today = LocalDate.now(clock);
		Map<Long, List<PriceObservation>> observationsByTrip = observationRepository.findAllGroupedByTripId();

		List<TripRadar> radars = new ArrayList<>();
		for (Trip trip : tripRepository.findAll()) {
			List<PriceObservation> observations = observationsByTrip.getOrDefault(trip.id(), List.of());
			if (observations.isEmpty()) {
				continue;
			}
			radars.add(new TripRadar(trip, PriceRadarAnalyzer.analyze(observations), today));
		}
		radars.sort(RADAR_ORDER);
		return List.copyOf(radars);
	}

	public TripRadar getById(long tripId) {
		Trip trip = tripRepository.findById(tripId)
				.orElseThrow(() -> new TripNotFoundException(tripId));
		List<PriceObservation> observations = observationRepository.findByTripId(tripId);
		if (observations.isEmpty()) {
			throw new TripNotFoundException(tripId);
		}
		return new TripRadar(trip, PriceRadarAnalyzer.analyze(observations), LocalDate.now(clock));
	}
}
