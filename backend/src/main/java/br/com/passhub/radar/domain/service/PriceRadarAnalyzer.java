package br.com.passhub.radar.domain.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

import br.com.passhub.radar.domain.model.DailyPrice;
import br.com.passhub.radar.domain.model.PriceClassification;
import br.com.passhub.radar.domain.model.PriceObservation;
import br.com.passhub.radar.domain.model.PriceTrend;
import br.com.passhub.radar.domain.model.RadarAnalysis;
import br.com.passhub.radar.domain.model.RadarStatistics;

/**
 * Analisa uma rota a partir das ofertas coletadas.
 *
 * <p>A série histórica usada no radar é o menor preço de cada dia ("daily best"):
 * é o valor que um viajante disposto a escolher a melhor oferta da rota pagaria
 * naquela data. O preço atual é a oferta mais barata da coleta mais recente.
 */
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

		LocalDate latestDate = observations.stream()
				.map(PriceObservation::observedDate)
				.max(LocalDate::compareTo)
				.orElseThrow();

		List<PriceObservation> latestOffers = observations.stream()
				.filter(observation -> observation.observedDate().equals(latestDate))
				.sorted(Comparator.comparingLong(PriceObservation::priceCents)
						.thenComparing(PriceObservation::airline)
						.thenComparing(PriceObservation::flightNumber))
				.toList();
		PriceObservation currentOffer = latestOffers.getFirst();
		long currentPrice = currentOffer.priceCents();

		LocalDate windowStart = latestDate.minusDays(WINDOW_DAYS);
		Map<LocalDate, Long> dailyMinByDate = new TreeMap<>();
		for (PriceObservation observation : observations) {
			LocalDate date = observation.observedDate();
			if (date.isBefore(latestDate) && !date.isBefore(windowStart)) {
				dailyMinByDate.merge(date, observation.priceCents(), Math::min);
			}
		}

		List<DailyPrice> history = new ArrayList<>();
		for (Map.Entry<LocalDate, Long> entry : dailyMinByDate.entrySet()) {
			history.add(new DailyPrice(entry.getKey(), entry.getValue()));
		}
		history.add(new DailyPrice(latestDate, currentPrice));
		int offersCount = observations.size();

		if (dailyMinByDate.size() < MIN_SAMPLES) {
			return new RadarAnalysis(PriceClassification.INSUFFICIENT_DATA, currentOffer, latestOffers, null,
					history, dailyMinByDate.size(), WINDOW_DAYS, MIN_SAMPLES, offersCount);
		}

		List<DailyPrice> baseline = new ArrayList<>();
		for (Map.Entry<LocalDate, Long> entry : dailyMinByDate.entrySet()) {
			baseline.add(new DailyPrice(entry.getKey(), entry.getValue()));
		}

		List<Long> prices = baseline.stream()
				.map(DailyPrice::priceCents)
				.sorted()
				.toList();
		long lowerBand = percentile(prices, 0.25);
		long typical = percentile(prices, 0.50);
		long upperBand = percentile(prices, 0.75);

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

		LocalDate trendCutoff = latestDate.minusDays(TREND_WINDOW_DAYS);
		DailyPrice trendReference = baseline.stream()
				.filter(day -> !day.date().isAfter(trendCutoff))
				.max(Comparator.comparing(DailyPrice::date))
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
				baseline.getFirst().date(),
				baseline.getLast().date(),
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

		return new RadarAnalysis(classification, currentOffer, latestOffers, statistics, history,
				baseline.size(), WINDOW_DAYS, MIN_SAMPLES, offersCount);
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
