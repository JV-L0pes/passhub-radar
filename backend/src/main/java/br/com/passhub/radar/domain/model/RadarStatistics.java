package br.com.passhub.radar.domain.model;

import java.time.LocalDate;

public record RadarStatistics(
		int sampleSize,
		LocalDate periodStart,
		LocalDate periodEnd,
		long typicalPriceCents,
		long lowerBandCents,
		long upperBandCents,
		long minPriceCents,
		long maxPriceCents,
		long averagePriceCents,
		double variationFromTypicalPercent,
		int positionPercentile,
		Double trend7DaysPercent,
		PriceTrend trend) {
}
