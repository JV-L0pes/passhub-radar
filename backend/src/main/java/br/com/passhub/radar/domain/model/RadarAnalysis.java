package br.com.passhub.radar.domain.model;

import java.util.List;
import java.util.Objects;

public record RadarAnalysis(
		PriceClassification classification,
		PriceObservation current,
		RadarStatistics statistics,
		List<PriceObservation> history,
		int sampleSize,
		int windowDays,
		int minSamples) {

	public RadarAnalysis {
		Objects.requireNonNull(classification, "classification é obrigatória");
		Objects.requireNonNull(current, "current é obrigatória");
		history = List.copyOf(Objects.requireNonNull(history, "history é obrigatório"));
	}
}
