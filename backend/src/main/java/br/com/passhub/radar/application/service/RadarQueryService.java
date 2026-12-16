package br.com.passhub.radar.application.service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import br.com.passhub.radar.application.port.out.PriceObservationRepository;
import br.com.passhub.radar.application.port.out.RouteRepository;
import br.com.passhub.radar.application.view.RouteRadar;
import br.com.passhub.radar.domain.model.PriceObservation;
import br.com.passhub.radar.domain.model.Route;
import br.com.passhub.radar.domain.service.PriceRadarAnalyzer;

@Service
public class RadarQueryService {

	private static final Comparator<RouteRadar> RADAR_ORDER = Comparator
			.comparing((RouteRadar radar) -> radar.route().originIata())
			.thenComparing(radar -> radar.route().destinationIata())
			.thenComparing(radar -> radar.route().id());

	private final RouteRepository routeRepository;

	private final PriceObservationRepository observationRepository;

	public RadarQueryService(RouteRepository routeRepository,
			PriceObservationRepository observationRepository) {
		this.routeRepository = routeRepository;
		this.observationRepository = observationRepository;
	}

	public List<RouteRadar> listAll() {
		Map<Long, List<PriceObservation>> observationsByRoute = observationRepository.findAllGroupedByRouteId();

		List<RouteRadar> radars = new ArrayList<>();
		for (Route route : routeRepository.findAll()) {
			List<PriceObservation> observations = observationsByRoute.getOrDefault(route.id(), List.of());
			if (observations.isEmpty()) {
				continue;
			}
			radars.add(new RouteRadar(route, PriceRadarAnalyzer.analyze(observations)));
		}
		radars.sort(RADAR_ORDER);
		return List.copyOf(radars);
	}

	public RouteRadar getById(long routeId) {
		Route route = routeRepository.findById(routeId)
				.orElseThrow(() -> new RouteNotFoundException(routeId));
		List<PriceObservation> observations = observationRepository.findByRouteId(routeId);
		if (observations.isEmpty()) {
			throw new RouteNotFoundException(routeId);
		}
		return new RouteRadar(route, PriceRadarAnalyzer.analyze(observations));
	}
}
