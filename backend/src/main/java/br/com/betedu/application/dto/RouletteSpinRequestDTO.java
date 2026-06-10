package br.com.betedu.application.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

/**
 * DTO de entrada para uma aposta na Roleta.
 *
 * Validações de Compliance iGaming:
 *   - betAmount >= 0.01  (impede apostas negativas ou zeradas)
 *   - selectedColor obrigatório
 *
 * Estas validações são a primeira linha de defesa contra injeção de dados
 * maliciosos pelo cliente (ex: enviar betAmount = -1000 para ganhar dinheiro).
 */
public record RouletteSpinRequestDTO(

    @NotNull(message = "userId é obrigatório")
    String userId,

    @NotNull(message = "Valor da aposta é obrigatório")
    @DecimalMin(value = "0.01", message = "Aposta mínima é R$ 0,01")
    BigDecimal betAmount,

    @NotBlank(message = "Aposta é obrigatória (ex: RED, BLACK, GREEN, 1-12, ou número 0-36)")
    String selectedBet

) {}
