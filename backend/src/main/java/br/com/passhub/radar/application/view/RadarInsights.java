package br.com.passhub.radar.application.view;

import java.time.DayOfWeek;
import java.util.List;

public record RadarInsights(List<RouteAirlines> routeAirlines, List<WeekdayIndex> weekdayPattern) {

	public RadarInsights {
		routeAirlines = List.copyOf(routeAirlines);
		weekdayPattern = List.copyOf(weekdayPattern);
	}

	public record AirlineRouteStats(
			String airline,
			int offersCount,
			long averagePriceCents,
			int cheapestDays,
			boolean cheapest) {
	}

	public record RouteAirlines(
			long routeId,
			String originIata,
			String destinationIata,
			List<AirlineRouteStats> airlines) {

		public RouteAirlines {
			airlines = List.copyOf(airlines);
		}
	}

	public record WeekdayIndex(DayOfWeek weekday, double indexPercent) {
	}
}
