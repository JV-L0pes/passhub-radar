package br.com.passhub.radar.domain.model;

import java.util.Objects;

public record Route(
		Long id,
		String originIata,
		String originCity,
		String destinationIata,
		String destinationCity) {

	public Route {
		Objects.requireNonNull(originIata, "originIata é obrigatório");
		Objects.requireNonNull(originCity, "originCity é obrigatória");
		Objects.requireNonNull(destinationIata, "destinationIata é obrigatório");
		Objects.requireNonNull(destinationCity, "destinationCity é obrigatória");
	}
}
