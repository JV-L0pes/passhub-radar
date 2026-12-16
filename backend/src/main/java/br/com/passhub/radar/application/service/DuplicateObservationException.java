package br.com.passhub.radar.application.service;

public class DuplicateObservationException extends RuntimeException {

	public DuplicateObservationException() {
		super("Já existe uma cotação para essa rota, data, voo e companhia.");
	}
}
