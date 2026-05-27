package br.com.truthbet.application.dto;

import lombok.Builder;
import lombok.Value;

/**
 * DTO que carrega as odds de uma partida esportiva, 
 * revelando a "Ilusão de Controle" através do Overround (Juice).
 */
@Value
@Builder
public class SportsOddsDTO {

    // As Odds oferecidas para o usuário (Esmagadas pelo Overround)
    double offeredOddTeamA;
    double offeredOddTeamB;
    double offeredOddDraw;

    // As Odds justas (Fair Odds) ocultas, calculadas a partir da probabilidade real
    double fairOddTeamA;
    double fairOddTeamB;
    double fairOddDraw;

    // A margem de lucro oculta da casa embutida nestas odds (ex: 0.05 = 5%)
    double appliedOverround;

    // Nota educacional revelando a verdade sobre a margem da casa
    String educationalMathNote;
}
