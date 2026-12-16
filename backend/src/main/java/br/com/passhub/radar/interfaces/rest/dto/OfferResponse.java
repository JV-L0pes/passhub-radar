package br.com.passhub.radar.interfaces.rest.dto;

import br.com.passhub.radar.domain.model.PriceObservation;

public record OfferResponse(String airline, String flightNumber, long priceCents) {

	public static OfferResponse from(PriceObservation offer) {
		return new OfferResponse(offer.airline(), offer.flightNumber(), offer.priceCents());
	}
}
