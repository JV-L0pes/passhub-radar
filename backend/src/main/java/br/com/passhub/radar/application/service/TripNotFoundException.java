package br.com.passhub.radar.application.service;

public class TripNotFoundException extends RuntimeException {

	public TripNotFoundException(long tripId) {
		super("Viagem " + tripId + " não existe.");
	}
}
