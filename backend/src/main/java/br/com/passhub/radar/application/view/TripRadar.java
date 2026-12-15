package br.com.passhub.radar.application.view;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

import br.com.passhub.radar.domain.model.RadarAnalysis;
import br.com.passhub.radar.domain.model.Trip;

public record TripRadar(Trip trip, RadarAnalysis analysis, LocalDate referenceDate) {

	public long daysUntilDeparture() {
		return ChronoUnit.DAYS.between(referenceDate, trip.departureDate());
	}

	public DayOfWeek departureWeekday() {
		return trip.departureDate().getDayOfWeek();
	}
}
