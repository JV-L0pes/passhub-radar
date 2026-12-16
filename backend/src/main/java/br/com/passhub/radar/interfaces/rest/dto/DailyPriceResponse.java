package br.com.passhub.radar.interfaces.rest.dto;

import java.time.LocalDate;

import br.com.passhub.radar.domain.model.DailyPrice;

public record DailyPriceResponse(LocalDate date, long priceCents) {

	public static DailyPriceResponse from(DailyPrice dailyPrice) {
		return new DailyPriceResponse(dailyPrice.date(), dailyPrice.priceCents());
	}
}
