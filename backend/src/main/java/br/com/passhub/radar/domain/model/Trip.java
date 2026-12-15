package br.com.passhub.radar.domain.model;

import java.time.LocalDate;
import java.util.Objects;

public record Trip(Long id, Route route, LocalDate departureDate) {

	public Trip {
		Objects.requireNonNull(route, "route é obrigatória");
		Objects.requireNonNull(departureDate, "departureDate é obrigatória");
	}
}
