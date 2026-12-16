package br.com.passhub.radar.interfaces.rest.dto;

import java.time.LocalDate;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record RecordObservationRequest(
		@NotNull(message = "observedDate é obrigatória")
		LocalDate observedDate,

		@NotBlank(message = "airline é obrigatória")
		@Size(max = 80, message = "airline deve ter no máximo 80 caracteres")
		String airline,

		@NotBlank(message = "flightNumber é obrigatório")
		@Size(max = 10, message = "flightNumber deve ter no máximo 10 caracteres")
		@Pattern(regexp = "^[A-Za-z0-9]{3,10}$", message = "flightNumber deve ter de 3 a 10 letras ou dígitos")
		String flightNumber,

		@NotNull(message = "priceCents é obrigatório")
		@Positive(message = "priceCents deve ser maior que zero")
		@Max(value = 99_999_999L, message = "priceCents deve ser no máximo 99999999")
		Long priceCents) {
}
