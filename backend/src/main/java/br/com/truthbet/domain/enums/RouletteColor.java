package br.com.truthbet.domain.enums;

import java.util.Set;

/**
 * Cores possíveis na Roleta Europeia.
 *
 * NOTA EDUCACIONAL — A House Edge de 2.70% NÃO vem de manipulação de cores.
 * Ela vem da existência do número 0 (VERDE).
 *
 * Em 37 números igualmente prováveis:
 *   - 18 vermelhos → P(vermelho) = 18/37 = 48.65%
 *   - 18 pretos    → P(preto)    = 18/37 = 48.65%
 *   - 1 verde (0)  → P(verde)    = 1/37  =  2.70%  ← margem da casa
 *
 * Quando o zero sai, TODAS as apostas de cor perdem.
 * Isso garante que o valor esperado de uma aposta de R$ 1 seja:
 *   E[X] = (18/37) * R$1  +  (19/37) * (-R$1)  =  -R$0,027
 * Ou seja, a cada R$ 1 apostado, o jogador perde R$ 0,027 em média.
 */
public enum RouletteColor {
    RED, BLACK, GREEN;

    /** Números vermelhos na Roleta Europeia padrão (definidos pela norma EN 12655). */
    public static final Set<Integer> RED_NUMBERS = Set.of(
        1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36
    );

    /**
     * Determina a cor de um número na roleta.
     * Complexidade: O(1) via HashSet lookup.
     *
     * @param number número sorteado (0-36)
     * @return cor correspondente
     */
    public static RouletteColor fromNumber(int number) {
        if (number == 0)                      return GREEN;
        if (RED_NUMBERS.contains(number))     return RED;
        return BLACK;
    }

    /**
     * Retorna o multiplicador de pagamento para uma aposta de cor.
     * Verde sempre perde para o jogador (é a margem da casa).
     */
    public double payoutMultiplier() {
        return this == GREEN ? 0.0 : 2.0; // Vermelho/Preto pagam 1:1 (retorna 2x)
    }
}
