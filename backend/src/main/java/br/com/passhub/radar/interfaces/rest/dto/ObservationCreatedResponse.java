package br.com.passhub.radar.interfaces.rest.dto;

import java.time.Instant;

import br.com.passhub.radar.domain.model.PriceObservation;

public record ObservationCreatedResponse(
		Long id,
		long tripId,
		long priceCents,
		String currency,
		Instant observedAt,
		String source) {

	public static ObservationCreatedResponse from(long tripId, PriceObservation observation) {
		return new ObservationCreatedResponse(
				observation.id(),
				tripId,
				observation.priceCents(),
				observation.currency(),
				observation.observedAt(),
				observation.source());
	}
}
