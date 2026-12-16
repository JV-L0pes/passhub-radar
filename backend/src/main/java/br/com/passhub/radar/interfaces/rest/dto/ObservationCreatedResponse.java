package br.com.passhub.radar.interfaces.rest.dto;

import java.time.LocalDate;

import br.com.passhub.radar.domain.model.PriceObservation;

public record ObservationCreatedResponse(
		Long id,
		long routeId,
		LocalDate observedDate,
		String airline,
		String flightNumber,
		long priceCents,
		String currency,
		String source) {

	public static ObservationCreatedResponse from(long routeId, PriceObservation observation) {
		return new ObservationCreatedResponse(
				observation.id(),
				routeId,
				observation.observedDate(),
				observation.airline(),
				observation.flightNumber(),
				observation.priceCents(),
				observation.currency(),
				observation.source());
	}
}
