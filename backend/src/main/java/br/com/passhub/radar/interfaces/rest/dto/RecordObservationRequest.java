package br.com.passhub.radar.interfaces.rest.dto;

import java.time.Instant;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record RecordObservationRequest(
		@NotNull(message = "priceCents é obrigatório")
		@Positive(message = "priceCents deve ser maior que zero")
		@Max(value = 99_999_999L, message = "priceCents deve ser no máximo 99999999")
		Long priceCents,

		@NotNull(message = "observedAt é obrigatório")
		Instant observedAt,

		@Size(max = 40, message = "source deve ter no máximo 40 caracteres")
		String source) {
}
