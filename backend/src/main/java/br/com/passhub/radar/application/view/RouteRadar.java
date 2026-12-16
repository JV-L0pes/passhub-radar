package br.com.passhub.radar.application.view;

import br.com.passhub.radar.domain.model.RadarAnalysis;
import br.com.passhub.radar.domain.model.Route;

public record RouteRadar(Route route, RadarAnalysis analysis) {
}
