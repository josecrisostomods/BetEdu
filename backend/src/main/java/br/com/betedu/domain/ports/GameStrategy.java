package br.com.betedu.domain.ports;

import br.com.betedu.domain.models.BetRecord;
import br.com.betedu.domain.models.SpinResult;
import br.com.betedu.domain.enums.GameType;

/**
 * Strategy Pattern para isolar a lógica matemática pura de cada jogo.
 * Nenhuma dependência do Spring deve estar presente nesta interface (Clean
 * Architecture).
 */
public interface GameStrategy {

    /**
     * Executa a lógica do jogo baseado na aposta.
     */
    SpinResult play(BetRecord bet);

    /**
     * Verifica se esta estratégia suporta o tipo de jogo atual.
     */
    boolean supports(GameType type);
}
