package br.com.passhub.radar.domain.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import org.junit.jupiter.api.Test;

import br.com.passhub.radar.domain.model.DailyPrice;
import br.com.passhub.radar.domain.model.PriceClassification;
import br.com.passhub.radar.domain.model.PriceObservation;
import br.com.passhub.radar.domain.model.PriceTrend;
import br.com.passhub.radar.domain.model.RadarAnalysis;
import br.com.passhub.radar.domain.model.RadarStatistics;

class PriceRadarAnalyzerTest {

	private static final LocalDate BASE = LocalDate.of(2026, 12, 15);

	private static PriceObservation offer(LocalDate date, long priceCents, String airline, String flight) {
		return new PriceObservation(null, date, airline, flight, priceCents, "BRL", "test");
	}

	private static PriceObservation offer(int daysAgo, long priceCents) {
		return offer(BASE.minusDays(daysAgo), priceCents, "Cia Base", String.format("BX%04d", daysAgo + 100));
	}

	private static PriceObservation offer(int daysAgo, long priceCents, String airline, String flight) {
		return offer(BASE.minusDays(daysAgo), priceCents, airline, flight);
	}

	private static List<PriceObservation> evenBaseline() {
		List<PriceObservation> list = new ArrayList<>();
		for (int i = 16; i >= 1; i--) {
			list.add(offer(i, 10000 + (16 - i) * 2000L));
		}
		return list;
	}

	@Test
	void rejectsEmptyObservations() {
		assertThrows(IllegalArgumentException.class, () -> PriceRadarAnalyzer.analyze(List.of()));
		assertThrows(IllegalArgumentException.class, () -> PriceRadarAnalyzer.analyze(null));
	}

	@Test
	void rejectsInvalidObservationFields() {
		assertThrows(IllegalArgumentException.class, () -> offer(0, 0, "Cia", "FL100"));
		assertThrows(IllegalArgumentException.class, () -> offer(0, -100, "Cia", "FL100"));
		assertThrows(IllegalArgumentException.class, () -> offer(0, 1000, " ", "FL100"));
		assertThrows(IllegalArgumentException.class, () -> offer(0, 1000, "Cia", " "));
	}

	@Test
	void normalizesAirlineAndFlightNumber() {
		PriceObservation observation = new PriceObservation(null, BASE, "  VoeJá ", " vj1234 ", 1000, "BRL", "test");

		assertEquals("VoeJá", observation.airline());
		assertEquals("VJ1234", observation.flightNumber());
	}

	@Test
	void classifiesAsInsufficientDataWhenThereIsOnlyTheCurrentDay() {
		RadarAnalysis result = PriceRadarAnalyzer.analyze(List.of(
				offer(0, 32990, "Cia A", "AA1000")));

		assertEquals(PriceClassification.INSUFFICIENT_DATA, result.classification());
		assertNull(result.statistics());
		assertEquals(0, result.sampleSize());
		assertEquals(1, result.offersCount());
		assertEquals(1, result.history().size());
		assertEquals(BASE, result.history().getFirst().date());
		assertEquals(32990, result.currentOffer().priceCents());
		assertEquals(1, result.latestOffers().size());
	}

	@Test
	void classifiesAsInsufficientDataWithThirteenPriorDays() {
		List<PriceObservation> offers = new ArrayList<>();
		for (int i = 13; i >= 1; i--) {
			offers.add(offer(i, 10000 + i * 1000L));
		}
		offers.add(offer(0, 20000, "Cia A", "AA1000"));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(offers);

		assertEquals(PriceClassification.INSUFFICIENT_DATA, result.classification());
		assertNull(result.statistics());
		assertEquals(13, result.sampleSize());
		assertEquals(14, result.history().size());
		assertEquals(14, result.offersCount());
	}

	@Test
	void ignoresDaysOlderThanTheWindow() {
		List<PriceObservation> offers = new ArrayList<>();
		offers.add(offer(95, 999999));
		offers.add(offer(91, 888888));
		offers.addAll(evenBaseline());
		offers.add(offer(0, 20000, "Cia A", "AA1000"));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(offers);

		assertEquals(PriceClassification.NORMAL, result.classification());
		assertEquals(16, result.sampleSize());
		assertEquals(40000, result.statistics().maxPriceCents());
		assertEquals(10000, result.statistics().minPriceCents());
		assertEquals(17, result.history().size());
	}

	@Test
	void includesDayExactlyNinetyDaysBeforeLatestDate() {
		List<PriceObservation> offers = new ArrayList<>();
		offers.add(offer(90, 5000));
		for (int i = 15; i >= 1; i--) {
			offers.add(offer(i, 10000 + i * 1000L));
		}
		offers.add(offer(0, 20000, "Cia A", "AA1000"));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(offers);

		assertEquals(16, result.sampleSize());
		assertEquals(5000, result.statistics().minPriceCents());
		assertEquals(BASE.minusDays(90), result.history().getFirst().date());
	}

	@Test
	void usesTheCheapestOfferOfEachDayAsTheDailyPrice() {
		List<PriceObservation> offers = new ArrayList<>(evenBaseline());
		offers.add(offer(5, 35000, "Cia Cara", "CR5000"));
		offers.add(offer(3, 99999, "Cia Cara", "CR3000"));
		offers.add(offer(0, 20000, "Cia B", "BB2000"));
		offers.add(offer(0, 17500, "Cia A", "AA1000"));
		offers.add(offer(0, 30000, "Cia C", "CC3000"));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(offers);

		assertEquals(PriceClassification.GOOD_PRICE, result.classification());
		assertEquals(16, result.sampleSize());
		assertEquals(16 + 5, result.offersCount());
		assertEquals(17, result.history().size());
		assertEquals(17, result.history().stream().map(DailyPrice::date).distinct().count());
		DailyPrice dayFive = result.history().stream()
				.filter(day -> day.date().equals(BASE.minusDays(5)))
				.findFirst()
				.orElseThrow();
		assertEquals(32000, dayFive.priceCents());
		assertEquals(25000, result.statistics().typicalPriceCents());
		assertEquals(17500, result.statistics().lowerBandCents());
		assertEquals(32500, result.statistics().upperBandCents());
		assertEquals(17500, result.currentOffer().priceCents());
		assertEquals("Cia A", result.currentOffer().airline());
		assertEquals("AA1000", result.currentOffer().flightNumber());
		assertEquals(BASE, result.currentOffer().observedDate());
		assertEquals(List.of(17500L, 20000L, 30000L),
				result.latestOffers().stream().map(PriceObservation::priceCents).toList());
		assertEquals(List.of("Cia A", "Cia B", "Cia C"),
				result.latestOffers().stream().map(PriceObservation::airline).toList());
	}

	@Test
	void classifiesExactlyAtLowerBandAsGoodPrice() {
		List<PriceObservation> offers = new ArrayList<>(evenBaseline());
		offers.add(offer(0, 17500, "Cia A", "AA1000"));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(offers);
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
		List<PriceObservation> offers = new ArrayList<>(evenBaseline());
		offers.add(offer(0, 25000, "Cia A", "AA1000"));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(offers);

		assertEquals(PriceClassification.NORMAL, result.classification());
		assertEquals(0.0, result.statistics().variationFromTypicalPercent());
		assertEquals(50, result.statistics().positionPercentile());
	}

	@Test
	void classifiesExactlyAtUpperBandAsNormal() {
		List<PriceObservation> offers = new ArrayList<>(evenBaseline());
		offers.add(offer(0, 32500, "Cia A", "AA1000"));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(offers);

		assertEquals(PriceClassification.NORMAL, result.classification());
		assertEquals(75, result.statistics().positionPercentile());
		assertEquals(30.0, result.statistics().variationFromTypicalPercent());
	}

	@Test
	void classifiesOneCentAboveUpperBandAsAboveNormal() {
		List<PriceObservation> offers = new ArrayList<>(evenBaseline());
		offers.add(offer(0, 32501, "Cia A", "AA1000"));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(offers);

		assertEquals(PriceClassification.ABOVE_NORMAL, result.classification());
		assertEquals(30.0, result.statistics().variationFromTypicalPercent());
	}

	@Test
	void roundsVariationToOneDecimal() {
		List<PriceObservation> offers = new ArrayList<>();
		for (int i = 14; i >= 1; i--) {
			offers.add(offer(i, 10000));
		}
		offers.add(offer(0, 12345, "Cia A", "AA1000"));
		offers.add(offer(0, 15000, "Cia B", "BB1000"));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(offers);

		assertEquals(PriceClassification.ABOVE_NORMAL, result.classification());
		assertEquals(23.5, result.statistics().variationFromTypicalPercent());
		assertEquals(100, result.statistics().positionPercentile());
	}

	@Test
	void handlesRepeatedValuesInBaseline() {
		List<PriceObservation> offers = new ArrayList<>();
		for (int i = 14; i >= 1; i--) {
			offers.add(offer(i, 10000));
		}
		offers.add(offer(0, 10000, "Cia A", "AA1000"));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(offers);

		assertEquals(PriceClassification.GOOD_PRICE, result.classification());
		assertEquals(10000, result.statistics().typicalPriceCents());
		assertEquals(10000, result.statistics().lowerBandCents());
		assertEquals(10000, result.statistics().upperBandCents());
		assertEquals(100, result.statistics().positionPercentile());
	}

	@Test
	void sortsOutOfOrderObservationsAndKeepsHistoryChronological() {
		List<PriceObservation> offers = new ArrayList<>(evenBaseline());
		offers.add(offer(0, 17500, "Cia A", "AA1000"));
		Collections.shuffle(offers);

		RadarAnalysis result = PriceRadarAnalyzer.analyze(offers);

		assertEquals(PriceClassification.GOOD_PRICE, result.classification());
		assertEquals(17500, result.currentOffer().priceCents());
		assertEquals(17, result.history().size());
		for (int i = 1; i < result.history().size(); i++) {
			LocalDate previous = result.history().get(i - 1).date();
			LocalDate next = result.history().get(i).date();
			assertTrue(next.isAfter(previous));
		}
		assertEquals(BASE, result.history().getLast().date());
		assertEquals(17500, result.history().getLast().priceCents());
	}

	@Test
	void breaksTiesOnLatestOffersByAirlineThenFlight() {
		List<PriceObservation> offers = new ArrayList<>(evenBaseline());
		offers.add(offer(0, 20000, "Cia B", "BB2000"));
		offers.add(offer(0, 20000, "Cia A", "AA3000"));
		offers.add(offer(0, 20000, "Cia A", "AA1000"));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(offers);

		assertEquals("Cia A", result.currentOffer().airline());
		assertEquals("AA1000", result.currentOffer().flightNumber());
		assertEquals(List.of("AA1000", "AA3000", "BB2000"),
				result.latestOffers().stream().map(PriceObservation::flightNumber).toList());
	}

	@Test
	void marksTrendUpWhenPriceRisesAtLeastOnePercentOverSevenDays() {
		List<PriceObservation> offers = new ArrayList<>();
		for (int i = 14; i >= 7; i--) {
			offers.add(offer(i, 10000));
		}
		for (int i = 6; i >= 1; i--) {
			offers.add(offer(i, 11000));
		}
		offers.add(offer(0, 10100, "Cia A", "AA1000"));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(offers);

		assertEquals(PriceClassification.NORMAL, result.classification());
		assertEquals(PriceTrend.UP, result.statistics().trend());
		assertEquals(1.0, result.statistics().trend7DaysPercent());
	}

	@Test
	void marksTrendStableWhenVariationIsBelowOnePercent() {
		List<PriceObservation> offers = new ArrayList<>();
		for (int i = 14; i >= 1; i--) {
			offers.add(offer(i, 10000));
		}
		offers.add(offer(0, 10050, "Cia A", "AA1000"));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(offers);

		assertEquals(PriceTrend.STABLE, result.statistics().trend());
		assertEquals(0.5, result.statistics().trend7DaysPercent());
	}

	@Test
	void marksTrendDownWhenPriceFallsAtLeastOnePercentOverSevenDays() {
		List<PriceObservation> offers = new ArrayList<>();
		for (int i = 14; i >= 1; i--) {
			offers.add(offer(i, 10000));
		}
		offers.add(offer(0, 9000, "Cia A", "AA1000"));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(offers);

		assertEquals(PriceClassification.GOOD_PRICE, result.classification());
		assertEquals(PriceTrend.DOWN, result.statistics().trend());
		assertEquals(-10.0, result.statistics().trend7DaysPercent());
	}

	@Test
	void exposesBaselinePeriodAndStatisticsConsistency() {
		List<PriceObservation> offers = new ArrayList<>(evenBaseline());
		offers.add(offer(0, 20000, "Cia A", "AA1000"));

		RadarAnalysis result = PriceRadarAnalyzer.analyze(offers);
		RadarStatistics stats = result.statistics();

		assertEquals(BASE.minusDays(16), stats.periodStart());
		assertEquals(BASE.minusDays(1), stats.periodEnd());
		assertEquals(38, stats.positionPercentile());
		assertEquals(BASE.minusDays(16), result.history().getFirst().date());
		assertEquals(10000, result.history().getFirst().priceCents());
		assertEquals(17, result.history().size());
	}
}
