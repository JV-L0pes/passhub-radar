package br.com.passhub.radar.interfaces.rest.dto;

import java.util.List;

import br.com.passhub.radar.application.view.RadarInsights;

public record InsightsResponse(
		List<RouteAirlinesResponse> routeAirlines,
		List<WeekdayIndexResponse> weekdayPattern) {

	public static InsightsResponse from(RadarInsights insights) {
		return new InsightsResponse(
				insights.routeAirlines().stream().map(RouteAirlinesResponse::from).toList(),
				insights.weekdayPattern().stream().map(WeekdayIndexResponse::from).toList());
	}

	public record RouteAirlinesResponse(
			long routeId,
			String originIata,
			String destinationIata,
			List<AirlineRouteStatsResponse> airlines) {

		static RouteAirlinesResponse from(RadarInsights.RouteAirlines route) {
			return new RouteAirlinesResponse(route.routeId(), route.originIata(), route.destinationIata(),
					route.airlines().stream().map(AirlineRouteStatsResponse::from).toList());
		}
	}

	public record AirlineRouteStatsResponse(
			String airline,
			int offersCount,
			long averagePriceCents,
			int cheapestDays,
			boolean cheapest) {

		static AirlineRouteStatsResponse from(RadarInsights.AirlineRouteStats stats) {
			return new AirlineRouteStatsResponse(stats.airline(), stats.offersCount(),
					stats.averagePriceCents(), stats.cheapestDays(), stats.cheapest());
		}
	}

	public record WeekdayIndexResponse(String weekday, double indexPercent) {

		static WeekdayIndexResponse from(RadarInsights.WeekdayIndex index) {
			return new WeekdayIndexResponse(index.weekday().name(), index.indexPercent());
		}
	}
}
