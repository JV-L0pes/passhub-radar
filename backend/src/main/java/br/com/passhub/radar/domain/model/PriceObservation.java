package br.com.passhub.radar.domain.model;

import java.time.LocalDate;
import java.util.Locale;
import java.util.Objects;

public record PriceObservation(
		Long id,
		LocalDate observedDate,
		String airline,
		String flightNumber,
		long priceCents,
		String currency,
		String source) {

	public PriceObservation {
		Objects.requireNonNull(observedDate, "observedDate é obrigatória");
		if (airline == null || airline.isBlank()) {
			throw new IllegalArgumentException("airline é obrigatória");
		}
		if (flightNumber == null || flightNumber.isBlank()) {
			throw new IllegalArgumentException("flightNumber é obrigatório");
		}
		if (priceCents <= 0) {
			throw new IllegalArgumentException("priceCents deve ser maior que zero");
		}
		Objects.requireNonNull(currency, "currency é obrigatória");

		airline = airline.trim();
		flightNumber = flightNumber.trim().toUpperCase(Locale.ROOT);
	}
}
