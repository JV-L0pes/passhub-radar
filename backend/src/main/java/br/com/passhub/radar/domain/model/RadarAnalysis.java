package br.com.passhub.radar.domain.model;

import java.util.List;
import java.util.Objects;

public record RadarAnalysis(
		PriceClassification classification,
		PriceObservation currentOffer,
		List<PriceObservation> latestOffers,
		RadarStatistics statistics,
		List<DailyPrice> history,
		int sampleSize,
		int windowDays,
		int minSamples,
		int offersCount) {

	public RadarAnalysis {
		Objects.requireNonNull(classification, "classification é obrigatória");
		Objects.requireNonNull(currentOffer, "currentOffer é obrigatória");
		latestOffers = List.copyOf(Objects.requireNonNull(latestOffers, "latestOffers é obrigatório"));
		history = List.copyOf(Objects.requireNonNull(history, "history é obrigatório"));
	}
}
