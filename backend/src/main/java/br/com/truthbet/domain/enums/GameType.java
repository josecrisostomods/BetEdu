package br.com.truthbet.domain.enums;

/**
 * Tipos de jogos disponíveis na plataforma TruthBet.
 * Usado pelo Strategy Pattern para roteamento no GameMathService.
 */
public enum GameType {
    ROULETTE,
    SLOTS,
    CRASH,
    SPORTS,
    BLACKJACK
}
