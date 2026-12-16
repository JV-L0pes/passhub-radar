package br.com.passhub.radar.interfaces.rest;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.passhub.radar.application.service.ObservationService;
import br.com.passhub.radar.application.service.RadarQueryService;
import br.com.passhub.radar.domain.model.PriceObservation;
import br.com.passhub.radar.interfaces.rest.dto.ObservationCreatedResponse;
import br.com.passhub.radar.interfaces.rest.dto.RecordObservationRequest;
import br.com.passhub.radar.interfaces.rest.dto.RouteDetailResponse;
import br.com.passhub.radar.interfaces.rest.dto.RouteSummaryResponse;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/routes")
public class RadarController {

	private final RadarQueryService queryService;

	private final ObservationService observationService;

	public RadarController(RadarQueryService queryService, ObservationService observationService) {
		this.queryService = queryService;
		this.observationService = observationService;
	}

	@GetMapping
	public List<RouteSummaryResponse> list() {
		return queryService.listAll().stream().map(RouteSummaryResponse::from).toList();
	}

	@GetMapping("/{routeId}")
	public RouteDetailResponse detail(@PathVariable long routeId) {
		return RouteDetailResponse.from(queryService.getById(routeId));
	}

	@PostMapping("/{routeId}/observations")
	public ResponseEntity<ObservationCreatedResponse> recordObservation(@PathVariable long routeId,
			@Valid @RequestBody RecordObservationRequest request) {
		PriceObservation created = observationService.record(routeId, request.observedDate(),
				request.airline(), request.flightNumber(), request.priceCents());
		return ResponseEntity.created(URI.create("/api/routes/" + routeId))
				.body(ObservationCreatedResponse.from(routeId, created));
	}
}
