package br.com.truthbet.application.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

/**
 * DTO de entrada para uma jogada no Caça-Níqueis.
 * Mesmo princípio de proteção: aposta não pode ser zero ou negativa.
 */
public record SlotSpinRequestDTO(

    @NotNull(message = "userId é obrigatório")
    String userId,

    @NotNull(message = "Valor da aposta é obrigatório")
    @DecimalMin(value = "0.01", message = "Aposta mínima é R$ 0,01")
    BigDecimal betAmount

) {}
