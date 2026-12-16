package br.com.passhub.radar.interfaces.rest.dto;

import java.time.Instant;
import java.time.LocalDate;

import br.com.passhub.radar.application.view.TripRadar;
import br.com.passhub.radar.domain.model.RadarAnalysis;
import br.com.passhub.radar.domain.model.RadarStatistics;
import br.com.passhub.radar.domain.model.Route;

public record TripSummaryResponse(
		long tripId,
		RouteResponse origin,
		RouteResponse destination,
		LocalDate departureDate,
		String departureWeekday,
		long daysUntilDeparture,
		long currentPriceCents,
		String currency,
		Instant observedAt,
		String classification,
		Long typicalPriceCents,
		Long lowerBandCents,
		Long upperBandCents,
		Double variationFromTypicalPercent,
		int sampleSize,
		int minSamples) {

	public static TripSummaryResponse from(TripRadar radar) {
		RadarAnalysis analysis = radar.analysis();
		RadarStatistics statistics = analysis.statistics();
		Route route = radar.trip().route();
		return new TripSummaryResponse(
				radar.trip().id(),
				new RouteResponse(route.originIata(), route.originCity()),
				new RouteResponse(route.destinationIata(), route.destinationCity()),
				radar.trip().departureDate(),
				radar.departureWeekday().name(),
				radar.daysUntilDeparture(),
				analysis.current().priceCents(),
				analysis.current().currency(),
				analysis.current().observedAt(),
				analysis.classification().name(),
				statistics == null ? null : statistics.typicalPriceCents(),
				statistics == null ? null : statistics.lowerBandCents(),
				statistics == null ? null : statistics.upperBandCents(),
				statistics == null ? null : statistics.variationFromTypicalPercent(),
				analysis.sampleSize(),
				analysis.minSamples());
	}
}
