package br.com.passhub.radar.interfaces.rest;

import java.net.URI;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.ServletWebRequest;
import org.springframework.web.context.request.WebRequest;

import br.com.passhub.radar.application.service.DuplicateObservationException;
import br.com.passhub.radar.application.service.RouteNotFoundException;

@RestControllerAdvice
public class ApiExceptionHandler {

	private static final Logger log = LoggerFactory.getLogger(ApiExceptionHandler.class);

	@ExceptionHandler(RouteNotFoundException.class)
	public ResponseEntity<ProblemDetail> handleRouteNotFound(RouteNotFoundException exception,
			WebRequest request) {
		ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, exception.getMessage());
		problem.setTitle("Rota não encontrada");
		problem.setInstance(requestUri(request));
		return problemResponse(HttpStatus.NOT_FOUND, problem);
	}

	@ExceptionHandler(DuplicateObservationException.class)
	public ResponseEntity<ProblemDetail> handleDuplicateObservation(DuplicateObservationException exception,
			WebRequest request) {
		ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, exception.getMessage());
		problem.setTitle("Oferta já registrada");
		problem.setInstance(requestUri(request));
		return problemResponse(HttpStatus.CONFLICT, problem);
	}

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<ProblemDetail> handleValidation(MethodArgumentNotValidException exception,
			WebRequest request) {
		String detail = exception.getBindingResult().getFieldErrors().stream()
				.map(error -> error.getField() + ": " + error.getDefaultMessage())
				.collect(Collectors.joining("; "));
		ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, detail);
		problem.setTitle("Requisição inválida");
		problem.setInstance(requestUri(request));
		return problemResponse(HttpStatus.BAD_REQUEST, problem);
	}

	@ExceptionHandler(HttpMessageNotReadableException.class)
	public ResponseEntity<ProblemDetail> handleUnreadableBody(HttpMessageNotReadableException exception,
			WebRequest request) {
		ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST,
				"Corpo da requisição inválido ou ausente.");
		problem.setTitle("Requisição inválida");
		problem.setInstance(requestUri(request));
		return problemResponse(HttpStatus.BAD_REQUEST, problem);
	}

	@ExceptionHandler(IllegalArgumentException.class)
	public ResponseEntity<ProblemDetail> handleIllegalArgument(IllegalArgumentException exception,
			WebRequest request) {
		ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, exception.getMessage());
		problem.setTitle("Requisição inválida");
		problem.setInstance(requestUri(request));
		return problemResponse(HttpStatus.BAD_REQUEST, problem);
	}

	@ExceptionHandler(Exception.class)
	public ResponseEntity<ProblemDetail> handleUnexpected(Exception exception, WebRequest request) {
		log.error("Erro inesperado na API", exception);
		ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR,
				"Erro interno inesperado.");
		problem.setTitle("Erro interno");
		problem.setInstance(requestUri(request));
		return problemResponse(HttpStatus.INTERNAL_SERVER_ERROR, problem);
	}

	private static ResponseEntity<ProblemDetail> problemResponse(HttpStatus status, ProblemDetail problem) {
		return ResponseEntity.status(status).contentType(MediaType.APPLICATION_PROBLEM_JSON).body(problem);
	}

	private static URI requestUri(WebRequest request) {
		if (request instanceof ServletWebRequest servletRequest) {
			return URI.create(servletRequest.getRequest().getRequestURI());
		}
		return null;
	}
}
