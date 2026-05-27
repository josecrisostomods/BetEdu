package br.com.truthbet.domain.models;

import lombok.Builder;
import lombok.Value;

import java.math.BigDecimal;

/**
 * Value Object imutável (record-like via Lombok @Value + @Builder) que
 * representa o resultado de uma única rodada em qualquer jogo da TruthBet.
 *
 * É um DTO de domínio — não depende do Spring, de JPA nem de controllers.
 * Pode ser serializado diretamente pela camada de apresentação.
 *
 * Campos:
 *   - gameType:           qual jogo gerou este resultado
 *   - rawOutcome:         resultado bruto (número da roleta, símbolos do slot, etc.)
 *   - won:                se o jogador ganhou esta rodada
 *   - betAmount:          valor apostado pelo jogador
 *   - payoutAmount:       valor pago ao jogador (0 se perdeu)
 *   - netResult:          payoutAmount - betAmount (negativo = perda líquida)
 *   - houseEdgePct:       margem matemática da casa neste jogo (informativo)
 *   - educationalNote:    texto explicativo gerado pelo serviço para exibição no frontend,
 *                         revelando a verdade matemática daquela rodada específica
 */
@Value
@Builder
public class SpinResult {

    String     gameType;
    String     rawOutcome;
    boolean    won;
    BigDecimal betAmount;
    BigDecimal payoutAmount;
    BigDecimal netResult;
    double     houseEdgePct;
    String     educationalNote;
}
