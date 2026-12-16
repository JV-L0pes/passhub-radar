package br.com.passhub.radar.application.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

import org.springframework.stereotype.Service;

import br.com.passhub.radar.application.port.out.PriceObservationRepository;
import br.com.passhub.radar.application.port.out.RouteRepository;
import br.com.passhub.radar.application.view.RadarInsights;
import br.com.passhub.radar.application.view.RadarInsights.AirlineRouteStats;
import br.com.passhub.radar.application.view.RadarInsights.RouteAirlines;
import br.com.passhub.radar.application.view.RadarInsights.WeekdayIndex;
import br.com.passhub.radar.domain.model.PriceObservation;
import br.com.passhub.radar.domain.model.Route;

/**
 * Indicadores derivados de todas as ofertas coletadas: média por companhia em cada
 * rota (com a companhia mais barata com mais frequência) e índice semanal do menor
 * preço diário. O índice semanal é normalizado pela média de cada rota antes de
 * cruzar rotas, porque as rotas têm níveis de preço muito diferentes.
 */
@Service
public class InsightsQueryService {

	private final RouteRepository routeRepository;

	private final PriceObservationRepository observationRepository;

	public InsightsQueryService(RouteRepository routeRepository,
			PriceObservationRepository observationRepository) {
		this.routeRepository = routeRepository;
		this.observationRepository = observationRepository;
	}

	public RadarInsights compute() {
		Map<Long, List<PriceObservation>> grouped = observationRepository.findAllGroupedByRouteId();
		List<Route> routes = routeRepository.findAll();

		List<RouteAirlines> routeAirlines = new ArrayList<>();
		Map<DayOfWeek, Double> weekdayRatioSum = new EnumMap<>(DayOfWeek.class);
		Map<DayOfWeek, Integer> weekdayDays = new EnumMap<>(DayOfWeek.class);

		for (Route route : routes) {
			List<PriceObservation> observations = grouped.getOrDefault(route.id(), List.of());
			if (observations.isEmpty()) {
				continue;
			}

			Map<LocalDate, List<PriceObservation>> offersByDate = new TreeMap<>();
			for (PriceObservation observation : observations) {
				offersByDate.computeIfAbsent(observation.observedDate(), date -> new ArrayList<>())
						.add(observation);
			}

			Map<String, AirlineAccumulator> airlines = new HashMap<>();
			double dailyMinSum = 0;
			for (List<PriceObservation> offers : offersByDate.values()) {
				List<PriceObservation> sorted = offers.stream()
						.sorted(Comparator.comparingLong(PriceObservation::priceCents)
								.thenComparing(PriceObservation::airline)
								.thenComparing(PriceObservation::flightNumber))
						.toList();
				PriceObservation cheapestOffer = sorted.getFirst();
				for (PriceObservation offer : offers) {
					airlineAccumulator(airlines, offer).addOffer(offer.priceCents());
				}
				airlineAccumulator(airlines, cheapestOffer).addCheapestDay();
				dailyMinSum += cheapestOffer.priceCents();
			}

			double routeAverageDailyMin = dailyMinSum / offersByDate.size();
			for (Map.Entry<LocalDate, List<PriceObservation>> entry : offersByDate.entrySet()) {
				long dailyMin = entry.getValue().stream()
						.mapToLong(PriceObservation::priceCents)
						.min()
						.orElseThrow();
				DayOfWeek weekday = entry.getKey().getDayOfWeek();
				weekdayRatioSum.merge(weekday, dailyMin / routeAverageDailyMin, Double::sum);
				weekdayDays.merge(weekday, 1, Integer::sum);
			}

			List<AirlineRouteStats> stats = airlines.entrySet().stream()
					.map(entry -> new AirlineRouteStats(
							entry.getKey(),
							entry.getValue().offersCount,
							Math.round((double) entry.getValue().totalPriceCents / entry.getValue().offersCount),
							entry.getValue().cheapestDays,
							false))
					.sorted(Comparator.comparingInt(AirlineRouteStats::cheapestDays).reversed()
							.thenComparingLong(AirlineRouteStats::averagePriceCents)
							.thenComparing(AirlineRouteStats::airline))
					.toList();

			List<AirlineRouteStats> withWinner = new ArrayList<>();
			for (int index = 0; index < stats.size(); index++) {
				AirlineRouteStats airline = stats.get(index);
				withWinner.add(new AirlineRouteStats(airline.airline(), airline.offersCount(),
						airline.averagePriceCents(), airline.cheapestDays(), index == 0));
			}
			routeAirlines.add(new RouteAirlines(route.id(), route.originIata(), route.destinationIata(),
					withWinner));
		}

		List<WeekdayIndex> weekdayPattern = new ArrayList<>();
		for (DayOfWeek weekday : List.of(DayOfWeek.MONDAY, DayOfWeek.TUESDAY, DayOfWeek.WEDNESDAY,
				DayOfWeek.THURSDAY, DayOfWeek.FRIDAY, DayOfWeek.SATURDAY, DayOfWeek.SUNDAY)) {
			Integer days = weekdayDays.get(weekday);
			if (days == null || days == 0) {
				weekdayPattern.add(new WeekdayIndex(weekday, 100.0));
			}
			else {
				double index = 100.0 * weekdayRatioSum.get(weekday) / days;
				weekdayPattern.add(new WeekdayIndex(weekday, roundOneDecimal(index)));
			}
		}

		return new RadarInsights(routeAirlines, weekdayPattern);
	}

	private static AirlineAccumulator airlineAccumulator(Map<String, AirlineAccumulator> airlines,
			PriceObservation offer) {
		return airlines.computeIfAbsent(offer.airline(), name -> new AirlineAccumulator());
	}

	private static double roundOneDecimal(double value) {
		return BigDecimal.valueOf(value).setScale(1, RoundingMode.HALF_UP).doubleValue();
	}

	private static final class AirlineAccumulator {

		private int offersCount;

		private long totalPriceCents;

		private int cheapestDays;

		private void addOffer(long priceCents) {
			offersCount++;
			totalPriceCents += priceCents;
		}

		private void addCheapestDay() {
			cheapestDays++;
		}
	}
}
