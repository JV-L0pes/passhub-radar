package br.com.passhub.radar.application.port.out;

import java.util.List;
import java.util.Optional;

import br.com.passhub.radar.domain.model.Trip;

public interface TripRepository {

	List<Trip> findAll();

	Optional<Trip> findById(long id);
}
