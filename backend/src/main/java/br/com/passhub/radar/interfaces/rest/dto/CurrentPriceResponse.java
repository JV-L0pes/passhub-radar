package br.com.passhub.radar.interfaces.rest.dto;

import java.time.Instant;

import br.com.passhub.radar.domain.model.PriceObservation;

public record CurrentPriceResponse(long priceCents, String currency, Instant observedAt) {

	public static CurrentPriceResponse from(PriceObservation observation) {
		return new CurrentPriceResponse(observation.priceCents(), observation.currency(), observation.observedAt());
	}
}
