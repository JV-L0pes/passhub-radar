package br.com.passhub.radar.interfaces.rest;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.passhub.radar.application.service.InsightsQueryService;
import br.com.passhub.radar.interfaces.rest.dto.InsightsResponse;

@RestController
@RequestMapping("/api/insights")
public class InsightsController {

	private final InsightsQueryService insightsService;

	public InsightsController(InsightsQueryService insightsService) {
		this.insightsService = insightsService;
	}

	@GetMapping
	public InsightsResponse insights() {
		return InsightsResponse.from(insightsService.compute());
	}
}
