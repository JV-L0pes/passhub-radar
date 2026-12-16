package br.com.passhub.radar.domain.model;

import java.time.LocalDate;
import java.util.Objects;

public record DailyPrice(LocalDate date, long priceCents) {

	public DailyPrice {
		Objects.requireNonNull(date, "date é obrigatória");
		if (priceCents <= 0) {
			throw new IllegalArgumentException("priceCents deve ser maior que zero");
		}
	}
}
