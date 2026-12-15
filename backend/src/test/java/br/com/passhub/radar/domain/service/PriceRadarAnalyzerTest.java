package br.com.passhub.radar.domain.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import org.junit.jupiter.api.Test;

import br.com.passhub.radar.domain.model.PriceClassification;
import br.com.passhub.radar.domain.model.PriceObservation;
import br.com.passhub.radar.domain.model.PriceTrend;
import br.com.passhub.radar.domain.model.RadarAnalysis;
import br.com.passhub.radar.domain.model.RadarStatistics;

class PriceRadarAnalyzerTest {

	private static final Instant BASE = Instant.parse("2026-12-15T12:00:00Z");

	private static PriceObservation obs(int daysAgo, long priceCents) {
		return new PriceObservation(null, priceCents, "BRL", BASE.minus(daysAgo, ChronoUnit.DAYS), "test");
	}

	private static List<PriceObservation> evenBaseline() {
		List<PriceObservation> list = new ArrayList<>();
		for (int i = 16; i >= 1; i--) {
			list.add(obs(i, 10000 + (16 - i) * 2000L));
		}
		return list;
	}

	@Test
	void rejectsEmptyObservations() {
		assertThrows(IllegalArgumentException.class, () -> PriceRadarAnalyzer.analyze(List.of()));
		assertThrows(IllegalArgumentException.class, () -> PriceRadarAnalyzer.analyze(null));
	}

	@Test
	void rejectsNonPositivePriceInObservation() {
		assertThrows(IllegalArgumentException.class,
				() -> new PriceObservation(null, 0, "BRL", BASE, "test"));
		assertThrows(IllegalArgumentException.class,
				() -> new PriceObservation(null, -100, "BRL", BASE, "test"));
	}

	@Test
	void classifiesAsInsufficientDataWhenThereIsOnlyTheCurrentObservation() {
		RadarAnalysis result = PriceRadarAnalyzer.analyze(List.of(obs(0, 32990)));

		assertEquals(PriceClassification.INSUFFICIENT_DATA, result.classification());
		assertNull(result.statistics());
		assertEquals(0, result.sampleSize());
		assertEquals(1, result.history().size());
		assertEquals(32990, result.current().priceCents());
	}

	@Test
	void classifiesAsInsufficientDataWithThirteenPriorObservations() {
		List<PriceObservation> list = new ArrayList<>();
		for (int i = 13; i >= 1; i--) {
			list.add(obs(i, 10000 + i * 1000L));
		}
		list.add(obs(0, 20000));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(list);

		assertEquals(PriceClassification.INSUFFICIENT_DATA, result.classification());
		assertNull(result.statistics());
		assertEquals(13, result.sampleSize());
		assertEquals(14, result.history().size());
	}

	@Test
	void ignoresPriorObservationsOlderThanTheWindow() {
		List<PriceObservation> list = new ArrayList<>();
		list.add(obs(95, 999999));
		list.add(obs(91, 888888));
		list.addAll(evenBaseline());
		list.add(obs(0, 20000));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(list);

		assertEquals(PriceClassification.NORMAL, result.classification());
		assertEquals(16, result.sampleSize());
		assertEquals(40000, result.statistics().maxPriceCents());
		assertEquals(10000, result.statistics().minPriceCents());
		assertEquals(17, result.history().size());
	}

	@Test
	void includesObservationExactlyNinetyDaysBeforeCurrent() {
		List<PriceObservation> list = new ArrayList<>();
		list.add(obs(90, 5000));
		for (int i = 15; i >= 1; i--) {
			list.add(obs(i, 10000 + i * 1000L));
		}
		list.add(obs(0, 20000));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(list);

		assertEquals(16, result.sampleSize());
		assertEquals(5000, result.statistics().minPriceCents());
	}

	@Test
	void classifiesExactlyAtLowerBandAsGoodPrice() {
		List<PriceObservation> list = new ArrayList<>(evenBaseline());
		list.add(obs(0, 17500));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(list);
		RadarStatistics stats = result.statistics();

		assertEquals(PriceClassification.GOOD_PRICE, result.classification());
		assertEquals(16, stats.sampleSize());
		assertEquals(17500, stats.lowerBandCents());
		assertEquals(25000, stats.typicalPriceCents());
		assertEquals(32500, stats.upperBandCents());
		assertEquals(10000, stats.minPriceCents());
		assertEquals(40000, stats.maxPriceCents());
		assertEquals(25000, stats.averagePriceCents());
		assertEquals(25, stats.positionPercentile());
		assertEquals(-30.0, stats.variationFromTypicalPercent());
		assertEquals(PriceRadarAnalyzer.WINDOW_DAYS, result.windowDays());
		assertEquals(PriceRadarAnalyzer.MIN_SAMPLES, result.minSamples());
		assertEquals(17, result.history().size());
	}

	@Test
	void classifiesInsideBandsAsNormal() {
		List<PriceObservation> list = new ArrayList<>(evenBaseline());
		list.add(obs(0, 25000));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(list);

		assertEquals(PriceClassification.NORMAL, result.classification());
		assertEquals(0.0, result.statistics().variationFromTypicalPercent());
		assertEquals(50, result.statistics().positionPercentile());
	}

	@Test
	void classifiesExactlyAtUpperBandAsNormal() {
		List<PriceObservation> list = new ArrayList<>(evenBaseline());
		list.add(obs(0, 32500));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(list);

		assertEquals(PriceClassification.NORMAL, result.classification());
		assertEquals(75, result.statistics().positionPercentile());
		assertEquals(30.0, result.statistics().variationFromTypicalPercent());
	}

	@Test
	void classifiesOneCentAboveUpperBandAsAboveNormal() {
		List<PriceObservation> list = new ArrayList<>(evenBaseline());
		list.add(obs(0, 32501));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(list);

		assertEquals(PriceClassification.ABOVE_NORMAL, result.classification());
		assertEquals(30.0, result.statistics().variationFromTypicalPercent());
	}

	@Test
	void roundsVariationToOneDecimal() {
		List<PriceObservation> list = new ArrayList<>();
		for (int i = 14; i >= 1; i--) {
			list.add(obs(i, 10000));
		}
		list.add(obs(0, 12345));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(list);

		assertEquals(PriceClassification.ABOVE_NORMAL, result.classification());
		assertEquals(23.5, result.statistics().variationFromTypicalPercent());
		assertEquals(100, result.statistics().positionPercentile());
	}

	@Test
	void handlesRepeatedValuesInBaseline() {
		List<PriceObservation> list = new ArrayList<>();
		for (int i = 14; i >= 1; i--) {
			list.add(obs(i, 10000));
		}
		list.add(obs(0, 10000));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(list);

		assertEquals(PriceClassification.GOOD_PRICE, result.classification());
		assertEquals(10000, result.statistics().typicalPriceCents());
		assertEquals(10000, result.statistics().lowerBandCents());
		assertEquals(10000, result.statistics().upperBandCents());
		assertEquals(100, result.statistics().positionPercentile());
	}

	@Test
	void sortsOutOfOrderObservations() {
		List<PriceObservation> list = new ArrayList<>(evenBaseline());
		list.add(obs(0, 17500));
		Collections.shuffle(list);

		RadarAnalysis result = PriceRadarAnalyzer.analyze(list);

		assertEquals(PriceClassification.GOOD_PRICE, result.classification());
		assertEquals(17500, result.current().priceCents());
		assertEquals(17, result.history().size());
		for (int i = 1; i < result.history().size(); i++) {
			Instant previous = result.history().get(i - 1).observedAt();
			Instant next = result.history().get(i).observedAt();
			assertEquals(false, next.isBefore(previous));
		}
		assertEquals(BASE, result.history().getLast().observedAt());
	}

	@Test
	void marksTrendUpWhenPriceRisesAtLeastOnePercentOverSevenDays() {
		List<PriceObservation> list = new ArrayList<>();
		for (int i = 14; i >= 7; i--) {
			list.add(obs(i, 10000));
		}
		for (int i = 6; i >= 1; i--) {
			list.add(obs(i, 11000));
		}
		list.add(obs(0, 10100));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(list);

		assertEquals(PriceTrend.UP, result.statistics().trend());
		assertEquals(1.0, result.statistics().trend7DaysPercent());
	}

	@Test
	void marksTrendStableWhenVariationIsBelowOnePercent() {
		List<PriceObservation> list = new ArrayList<>();
		for (int i = 14; i >= 1; i--) {
			list.add(obs(i, 10000));
		}
		list.add(obs(0, 10050));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(list);

		assertEquals(PriceTrend.STABLE, result.statistics().trend());
		assertEquals(0.5, result.statistics().trend7DaysPercent());
	}

	@Test
	void marksTrendDownWhenPriceFallsAtLeastOnePercentOverSevenDays() {
		List<PriceObservation> list = new ArrayList<>();
		for (int i = 14; i >= 1; i--) {
			list.add(obs(i, 10000));
		}
		list.add(obs(0, 9000));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(list);

		assertEquals(PriceClassification.GOOD_PRICE, result.classification());
		assertEquals(PriceTrend.DOWN, result.statistics().trend());
		assertEquals(-10.0, result.statistics().trend7DaysPercent());
	}

	@Test
	void marksTrendUnknownWithoutAnObservationSevenDaysBack() {
		List<PriceObservation> list = new ArrayList<>();
		Instant start = BASE.minus(6, ChronoUnit.DAYS);
		for (int i = 0; i < 14; i++) {
			list.add(new PriceObservation(null, 10000, "BRL", start.plus(i * 10L, ChronoUnit.HOURS), "test"));
		}
		list.add(obs(0, 9000));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(list);

		assertEquals(PriceClassification.GOOD_PRICE, result.classification());
		assertEquals(PriceTrend.UNKNOWN, result.statistics().trend());
		assertNull(result.statistics().trend7DaysPercent());
	}

	@Test
	void exposesBaselinePeriodAndStatisticsConsistency() {
		List<PriceObservation> list = new ArrayList<>(evenBaseline());
		list.add(obs(0, 20000));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(list);
		RadarStatistics stats = result.statistics();

		assertEquals(BASE.minus(16, ChronoUnit.DAYS), stats.periodStart());
		assertEquals(BASE.minus(1, ChronoUnit.DAYS), stats.periodEnd());
		assertEquals(38, stats.positionPercentile());
	}
}
