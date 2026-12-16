package br.com.passhub.radar.interfaces.rest.dto;

import java.time.LocalDate;
import java.util.List;

public final class RouteRadarFixtures {

	private RouteRadarFixtures() {
	}

	public record RoutePointDto(String iata, String city) {
	}

	public record RouteSummaryDto(
			long routeId,
			RoutePointDto origin,
			RoutePointDto destination,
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
			List<DailyPriceDto> history) {
	}

	public record StatisticsDto(
			int sampleSize,
			LocalDate periodStart,
			LocalDate periodEnd,
			long typicalPriceCents,
			long lowerBandCents,
			long upperBandCents,
			long minPriceCents,
			long maxPriceCents,
			long averagePriceCents,
			int positionPercentile,
			double variationFromTypicalPercent,
			String trend,
			Double trend7DaysPercent) {
	}

	public record CurrentOfferDto(
			long priceCents,
			String currency,
			String airline,
			String flightNumber,
			LocalDate observedDate) {
	}

	public record DailyPriceDto(LocalDate date, long priceCents) {
	}

	public record OfferDto(String airline, String flightNumber, long priceCents) {
	}

	public record RouteDetailDto(
			long routeId,
			RoutePointDto origin,
			RoutePointDto destination,
			CurrentOfferDto current,
			String classification,
			int windowDays,
			int minSamples,
			int offersCount,
			StatisticsDto statistics,
			List<DailyPriceDto> history,
			List<OfferDto> latestOffers) {
	}
}
