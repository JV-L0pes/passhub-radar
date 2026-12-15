package br.com.passhub.radar.interfaces.rest.dto;

import java.time.Instant;

import br.com.passhub.radar.domain.model.PriceObservation;

public record PricePointResponse(Instant observedAt, long priceCents) {

	public static PricePointResponse from(PriceObservation observation) {
		return new PricePointResponse(observation.observedAt(), observation.priceCents());
	}
}
