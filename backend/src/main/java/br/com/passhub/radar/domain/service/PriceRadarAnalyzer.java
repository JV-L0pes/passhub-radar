package br.com.passhub.radar.domain.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

import br.com.passhub.radar.domain.model.PriceClassification;
import br.com.passhub.radar.domain.model.PriceObservation;
import br.com.passhub.radar.domain.model.PriceTrend;
import br.com.passhub.radar.domain.model.RadarAnalysis;
import br.com.passhub.radar.domain.model.RadarStatistics;

public final class PriceRadarAnalyzer {

	public static final int WINDOW_DAYS = 90;
	public static final int MIN_SAMPLES = 14;
	public static final int TREND_WINDOW_DAYS = 7;
	public static final double TREND_STABLE_THRESHOLD_PERCENT = 1.0;

	private PriceRadarAnalyzer() {
	}

	public static RadarAnalysis analyze(List<PriceObservation> observations) {
		if (observations == null || observations.isEmpty()) {
			throw new IllegalArgumentException("É necessária ao menos uma cotação para analisar");
		}
		List<PriceObservation> sorted = observations.stream()
				.sorted(Comparator.comparing(PriceObservation::observedAt))
				.toList();
		PriceObservation current = sorted.getLast();
		Instant windowStart = current.observedAt().minus(WINDOW_DAYS, ChronoUnit.DAYS);

		List<PriceObservation> baseline = sorted.stream()
				.filter(observation -> observation.observedAt().isBefore(current.observedAt()))
				.filter(observation -> !observation.observedAt().isBefore(windowStart))
				.toList();

		List<PriceObservation> history = new ArrayList<>(baseline);
		history.add(current);

		if (baseline.size() < MIN_SAMPLES) {
			return new RadarAnalysis(PriceClassification.INSUFFICIENT_DATA, current, null, history,
					baseline.size(), WINDOW_DAYS, MIN_SAMPLES);
		}

		List<Long> prices = baseline.stream().map(PriceObservation::priceCents).sorted().toList();
		long lowerBand = percentile(prices, 0.25);
		long typical = percentile(prices, 0.50);
		long upperBand = percentile(prices, 0.75);
		long currentPrice = current.priceCents();

		PriceClassification classification;
		if (currentPrice <= lowerBand) {
			classification = PriceClassification.GOOD_PRICE;
		}
		else if (currentPrice <= upperBand) {
			classification = PriceClassification.NORMAL;
		}
		else {
			classification = PriceClassification.ABOVE_NORMAL;
		}

		double variation = percentChange(currentPrice, typical);
		long countAtOrBelow = prices.stream().filter(price -> price <= currentPrice).count();
		int positionPercentile = (int) Math.round(countAtOrBelow * 100.0 / prices.size());
		long average = Math.round(prices.stream().mapToLong(Long::longValue).average().orElseThrow());

		Instant trendCutoff = current.observedAt().minus(TREND_WINDOW_DAYS, ChronoUnit.DAYS);
		PriceObservation trendReference = baseline.stream()
				.filter(observation -> !observation.observedAt().isAfter(trendCutoff))
				.max(Comparator.comparing(PriceObservation::observedAt))
				.orElse(null);

		Double trendPercent = null;
		PriceTrend trend = PriceTrend.UNKNOWN;
		if (trendReference != null) {
			trendPercent = percentChange(currentPrice, trendReference.priceCents());
			if (trendPercent >= TREND_STABLE_THRESHOLD_PERCENT) {
				trend = PriceTrend.UP;
			}
			else if (trendPercent <= -TREND_STABLE_THRESHOLD_PERCENT) {
				trend = PriceTrend.DOWN;
			}
			else {
				trend = PriceTrend.STABLE;
			}
		}

		RadarStatistics statistics = new RadarStatistics(
				baseline.size(),
				baseline.getFirst().observedAt(),
				baseline.getLast().observedAt(),
				typical,
				lowerBand,
				upperBand,
				prices.getFirst(),
				prices.getLast(),
				average,
				variation,
				positionPercentile,
				trendPercent,
				trend);

		return new RadarAnalysis(classification, current, statistics, history,
				baseline.size(), WINDOW_DAYS, MIN_SAMPLES);
	}

	private static long percentile(List<Long> sortedPrices, double fraction) {
		if (sortedPrices.size() == 1) {
			return sortedPrices.getFirst();
		}
		double rank = fraction * (sortedPrices.size() - 1);
		int lower = (int) Math.floor(rank);
		int upper = (int) Math.ceil(rank);
		double value = sortedPrices.get(lower)
				+ (rank - lower) * (sortedPrices.get(upper) - sortedPrices.get(lower));
		return Math.round(value);
	}

	private static double percentChange(long current, long reference) {
		double raw = (current - reference) * 100.0 / reference;
		return BigDecimal.valueOf(raw).setScale(1, RoundingMode.HALF_UP).doubleValue();
	}
}
