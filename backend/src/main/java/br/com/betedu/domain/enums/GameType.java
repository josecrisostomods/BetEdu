package br.com.betedu.domain.enums;

/**
 * Tipos de jogos disponíveis na plataforma BetEdu.
 * Usado pelo Strategy Pattern para roteamento no GameMathService.
 */
public enum GameType {
    ROULETTE,
    SLOTS,
    TIGER_FORTUNE,
    CRASH,
    SPORTS,
    BLACKJACK
}
