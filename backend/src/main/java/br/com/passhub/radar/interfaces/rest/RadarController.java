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
import br.com.passhub.radar.interfaces.rest.dto.TripDetailResponse;
import br.com.passhub.radar.interfaces.rest.dto.TripSummaryResponse;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/trips")
public class RadarController {

	private final RadarQueryService queryService;

	private final ObservationService observationService;

	public RadarController(RadarQueryService queryService, ObservationService observationService) {
		this.queryService = queryService;
		this.observationService = observationService;
	}

	@GetMapping
	public List<TripSummaryResponse> list() {
		return queryService.listAll().stream().map(TripSummaryResponse::from).toList();
	}

	@GetMapping("/{tripId}")
	public TripDetailResponse detail(@PathVariable long tripId) {
		return TripDetailResponse.from(queryService.getById(tripId));
	}

	@PostMapping("/{tripId}/observations")
	public ResponseEntity<ObservationCreatedResponse> recordObservation(@PathVariable long tripId,
			@Valid @RequestBody RecordObservationRequest request) {
		PriceObservation created = observationService.record(tripId, request.priceCents(), request.observedAt(),
				request.source());
		return ResponseEntity.created(URI.create("/api/trips/" + tripId))
				.body(ObservationCreatedResponse.from(tripId, created));
	}
}
