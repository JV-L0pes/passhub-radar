package br.com.passhub.radar.interfaces.rest.dto;

import java.time.LocalDate;
import java.util.List;

import br.com.passhub.radar.application.view.TripRadar;
import br.com.passhub.radar.domain.model.RadarAnalysis;
import br.com.passhub.radar.domain.model.Route;

public record TripDetailResponse(
		long tripId,
		RouteResponse origin,
		RouteResponse destination,
		LocalDate departureDate,
		String departureWeekday,
		long daysUntilDeparture,
		CurrentPriceResponse current,
		String classification,
		int windowDays,
		int minSamples,
		RadarStatisticsResponse statistics,
		List<PricePointResponse> history) {

	public static TripDetailResponse from(TripRadar radar) {
		RadarAnalysis analysis = radar.analysis();
		Route route = radar.trip().route();
		return new TripDetailResponse(
				radar.trip().id(),
				new RouteResponse(route.originIata(), route.originCity()),
				new RouteResponse(route.destinationIata(), route.destinationCity()),
				radar.trip().departureDate(),
				radar.departureWeekday().name(),
				radar.daysUntilDeparture(),
				CurrentPriceResponse.from(analysis.current()),
				analysis.classification().name(),
				analysis.windowDays(),
				analysis.minSamples(),
				analysis.statistics() == null ? null : RadarStatisticsResponse.from(analysis.statistics()),
				analysis.history().stream().map(PricePointResponse::from).toList());
	}
}
