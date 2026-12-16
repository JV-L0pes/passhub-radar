package br.com.passhub.radar.application.service;

public class RouteNotFoundException extends RuntimeException {

	public RouteNotFoundException(long routeId) {
		super("Rota " + routeId + " não existe.");
	}
}
