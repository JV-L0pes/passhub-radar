package br.com.passhub.radar.interfaces.rest.dto;

import java.util.List;

import br.com.passhub.radar.application.view.RouteRadar;
import br.com.passhub.radar.domain.model.RadarAnalysis;
import br.com.passhub.radar.domain.model.Route;

public record RouteDetailResponse(
		long routeId,
		RouteResponse origin,
		RouteResponse destination,
		CurrentOfferResponse current,
		String classification,
		int windowDays,
		int minSamples,
		int offersCount,
		RadarStatisticsResponse statistics,
		List<DailyPriceResponse> history,
		List<OfferResponse> latestOffers) {

	public static RouteDetailResponse from(RouteRadar radar) {
		RadarAnalysis analysis = radar.analysis();
		Route route = radar.route();
		return new RouteDetailResponse(
				route.id(),
				new RouteResponse(route.originIata(), route.originCity()),
				new RouteResponse(route.destinationIata(), route.destinationCity()),
				CurrentOfferResponse.from(analysis.currentOffer()),
				analysis.classification().name(),
				analysis.windowDays(),
				analysis.minSamples(),
				analysis.offersCount(),
				analysis.statistics() == null ? null : RadarStatisticsResponse.from(analysis.statistics()),
				analysis.history().stream().map(DailyPriceResponse::from).toList(),
				analysis.latestOffers().stream().map(OfferResponse::from).toList());
	}
}
