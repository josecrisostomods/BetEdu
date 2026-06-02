package br.com.betedu.domain.ports;

import br.com.betedu.domain.models.Bet;
import br.com.betedu.domain.models.GameResult;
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
    GameResult play(Bet bet);

    /**
     * Verifica se esta estratégia suporta o tipo de jogo atual.
     */
    boolean supports(GameType type);
}
