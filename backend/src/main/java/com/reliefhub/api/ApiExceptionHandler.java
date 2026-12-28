package com.reliefhub.api;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;

@RestControllerAdvice
@SuppressWarnings("unused")
public class ApiExceptionHandler {
    @ExceptionHandler(MethodArgumentNotValidException.class) @ResponseStatus(HttpStatus.BAD_REQUEST)
    Map<String, Object> validationError(MethodArgumentNotValidException exception) {
        String message = Optional.ofNullable(exception.getBindingResult().getFieldError())
            .map(error -> error.getDefaultMessage()).orElse("Request contains invalid values");
        return Map.of("timestamp", Instant.now(), "error", "Validation failed", "message", message);
    }
}
