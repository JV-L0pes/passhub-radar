package br.com.passhub.radar.interfaces.rest.dto;

import java.time.LocalDate;
import java.util.List;

import br.com.passhub.radar.application.view.RouteRadar;
import br.com.passhub.radar.domain.model.PriceObservation;
import br.com.passhub.radar.domain.model.RadarAnalysis;
import br.com.passhub.radar.domain.model.RadarStatistics;
import br.com.passhub.radar.domain.model.Route;

public record RouteSummaryResponse(
		long routeId,
		RouteResponse origin,
		RouteResponse destination,
		long currentPriceCents,
		String currency,
		String currentAirline,
		String currentFlightNumber,
		LocalDate observedDate,
		String classification,
		Long typicalPriceCents,
		Long lowerBandCents,
		Long upperBandCents,
		Double variationFromTypicalPercent,
		int sampleSize,
		int minSamples,
		int offersCount,
		List<DailyPriceResponse> history) {

	public static RouteSummaryResponse from(RouteRadar radar) {
		RadarAnalysis analysis = radar.analysis();
		RadarStatistics statistics = analysis.statistics();
		PriceObservation current = analysis.currentOffer();
		Route route = radar.route();
		return new RouteSummaryResponse(
				route.id(),
				new RouteResponse(route.originIata(), route.originCity()),
				new RouteResponse(route.destinationIata(), route.destinationCity()),
				current.priceCents(),
				current.currency(),
				current.airline(),
				current.flightNumber(),
				current.observedDate(),
				analysis.classification().name(),
				statistics == null ? null : statistics.typicalPriceCents(),
				statistics == null ? null : statistics.lowerBandCents(),
				statistics == null ? null : statistics.upperBandCents(),
				statistics == null ? null : statistics.variationFromTypicalPercent(),
				analysis.sampleSize(),
				analysis.minSamples(),
				analysis.offersCount(),
				analysis.history().stream().map(DailyPriceResponse::from).toList());
	}
}
