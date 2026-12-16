package br.com.passhub.radar.interfaces.rest.dto;

import java.time.LocalDate;

import br.com.passhub.radar.domain.model.PriceObservation;

public record CurrentOfferResponse(
		long priceCents,
		String currency,
		String airline,
		String flightNumber,
		LocalDate observedDate) {

	public static CurrentOfferResponse from(PriceObservation offer) {
		return new CurrentOfferResponse(
				offer.priceCents(),
				offer.currency(),
				offer.airline(),
				offer.flightNumber(),
				offer.observedDate());
	}
}
