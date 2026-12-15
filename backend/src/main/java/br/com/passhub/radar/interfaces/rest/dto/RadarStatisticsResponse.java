package br.com.passhub.radar.interfaces.rest.dto;

import java.time.Instant;

import br.com.passhub.radar.domain.model.RadarStatistics;

public record RadarStatisticsResponse(
		int windowDays,
		int minSamples,
		int sampleSize,
		Instant periodStart,
		Instant periodEnd,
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

	public static RadarStatisticsResponse from(RadarStatistics statistics, int windowDays, int minSamples) {
		return new RadarStatisticsResponse(
				windowDays,
				minSamples,
				statistics.sampleSize(),
				statistics.periodStart(),
				statistics.periodEnd(),
				statistics.typicalPriceCents(),
				statistics.lowerBandCents(),
				statistics.upperBandCents(),
				statistics.minPriceCents(),
				statistics.maxPriceCents(),
				statistics.averagePriceCents(),
				statistics.positionPercentile(),
				statistics.variationFromTypicalPercent(),
				statistics.trend().name(),
				statistics.trend7DaysPercent());
	}
}
