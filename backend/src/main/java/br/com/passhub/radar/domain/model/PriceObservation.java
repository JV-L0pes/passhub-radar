package br.com.passhub.radar.domain.model;

import java.time.Instant;
import java.util.Objects;

public record PriceObservation(Long id, long priceCents, String currency, Instant observedAt, String source) {

	public PriceObservation {
		if (priceCents <= 0) {
			throw new IllegalArgumentException("priceCents deve ser maior que zero");
		}
		Objects.requireNonNull(observedAt, "observedAt é obrigatório");
		Objects.requireNonNull(currency, "currency é obrigatória");
	}
}
