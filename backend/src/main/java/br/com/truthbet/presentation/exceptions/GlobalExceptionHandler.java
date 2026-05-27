package br.com.truthbet.presentation.exceptions;

import jakarta.validation.ConstraintViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Tratamento centralizado de erros da API (Clean Architecture — camada presentation).
 *
 * Segue RFC 9457 (Problem Details for HTTP APIs) para respostas padronizadas.
 * Garante que NUNCA retornemos stack traces ao cliente em produção.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    // ─────────────────────────────────────────────────────────────────────────
    // Validação de DTOs (@Valid / Bean Validation)
    // ─────────────────────────────────────────────────────────────────────────

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidationErrors(
            MethodArgumentNotValidException ex) {

        List<String> errors = ex.getBindingResult()
            .getFieldErrors()
            .stream()
            .map(fe -> fe.getField() + ": " + fe.getDefaultMessage())
            .collect(Collectors.toList());

        return buildResponse(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR",
            "Dados de entrada inválidos", errors);
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<Map<String, Object>> handleConstraintViolation(
            ConstraintViolationException ex) {

        List<String> errors = ex.getConstraintViolations()
            .stream()
            .map(cv -> cv.getPropertyPath() + ": " + cv.getMessage())
            .collect(Collectors.toList());

        return buildResponse(HttpStatus.BAD_REQUEST, "CONSTRAINT_VIOLATION",
            "Violação de restrição de dados", errors);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Erros de regra de negócio (Domínio)
    // ─────────────────────────────────────────────────────────────────────────

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, Object>> handleIllegalArgument(
            IllegalArgumentException ex) {

        return buildResponse(HttpStatus.UNPROCESSABLE_ENTITY, "BUSINESS_RULE_VIOLATION",
            ex.getMessage(), List.of());
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Catch-all (garante que nunca vaze stack trace)
    // ─────────────────────────────────────────────────────────────────────────

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGeneric(Exception ex) {
        return buildResponse(HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR",
            "Erro interno do servidor. Tente novamente.", List.of());
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Utilitário de construção de resposta padronizada
    // ─────────────────────────────────────────────────────────────────────────

    private ResponseEntity<Map<String, Object>> buildResponse(
            HttpStatus status, String errorCode, String message, List<String> details) {

        Map<String, Object> body = new HashMap<>();
        body.put("timestamp",  Instant.now().toString());
        body.put("status",     status.value());
        body.put("error",      errorCode);
        body.put("message",    message);
        if (!details.isEmpty()) body.put("details", details);
        return ResponseEntity.status(status).body(body);
    }
}
