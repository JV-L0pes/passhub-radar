package br.com.passhub.radar.application.port.out;

import java.util.List;
import java.util.Optional;

import br.com.passhub.radar.domain.model.Route;

public interface RouteRepository {

	List<Route> findAll();

	Optional<Route> findById(long id);
}
