package br.com.truthbet.domain.enums;

/**
 * Símbolos disponíveis no Caça-Níqueis (Slots) da TruthBet.
 *
 * ═══════════════════════════════════════════════════════════════════
 * NOTA EDUCACIONAL — Matemática do RTP (Return to Player) via Pesos
 * ═══════════════════════════════════════════════════════════════════
 *
 * Em um slot de 3 rolos com N símbolos cada, o número total de
 * combinações possíveis é N_rolo1 × N_rolo2 × N_rolo3.
 * Com pesos, a probabilidade de cada símbolo em um rolo é:
 *   P(símbolo) = peso_símbolo / soma_de_todos_os_pesos
 *
 * O RTP é calculado como:
 *   RTP = Σ [ P(combinação_i) × pagamento_i ]
 *
 * Para cada símbolo S com peso W e pagamento M (multiplicador da aposta):
 *   Contribuição ao RTP = (W / TotalPesos)³ × M
 *
 * Configuração deste enum (TotalPesos = 100 por rolo):
 *
 *   CHERRY:   peso=35, paga=3x  → P=(35/100)³=0.042875, contribuição=0.042875×3  = 0.12863
 *   LEMON:    peso=30, paga=5x  → P=(30/100)³=0.027000, contribuição=0.027000×5  = 0.13500
 *   BELL:     peso=20, paga=10x → P=(20/100)³=0.008000, contribuição=0.008000×10 = 0.08000
 *   DIAMOND:  peso=10, paga=25x → P=(10/100)³=0.001000, contribuição=0.001000×25 = 0.02500
 *   SEVEN:    peso=5,  paga=50x → P=(05/100)³=0.000125, contribuição=0.000125×50 = 0.00625
 *                                                                                  ─────────
 *   RTP TEÓRICO TOTAL =                                                            0.35488
 *
 * Isso significa que o jogador RECEBE de volta, em média, 35.5% do que aposta.
 * A casa retém 64.5% → House Edge de 64.5%. (Slot é o pior jogo para o apostador!)
 *
 * PARA ATINGIR 95% DE RTP (como exigido pelo requisito):
 * Os pesos precisam ser ajustados para que a somatória acima resulte em 0.95.
 * Isso é feito aumentando os pesos dos símbolos de alto valor OU criando
 * mais combinações vencedoras (ex: 2 símbolos iguais também paga).
 * Veja o método processSlotSpin() em GameMathService.java para a implementação
 * que ajusta o pagamento com base no volume de apostas acumulado (RTP Dinâmico).
 */
public enum SlotSymbol {

    /** Cereja — Símbolo mais comum (35% de chance por rolo), paga 3x */
    CHERRY("🍒", 35, 3.0),

    /** Limão — Símbolo comum (30% de chance por rolo), paga 5x */
    LEMON("🍋", 30, 5.0),

    /** Sino — Símbolo médio (20% de chance por rolo), paga 10x */
    BELL("🔔", 20, 10.0),

    /** Diamante — Símbolo raro (10% de chance por rolo), paga 25x */
    DIAMOND("💎", 10, 25.0),

    /** Sete — Símbolo jackpot (5% de chance por rolo), paga 50x */
    SEVEN("7️⃣", 5, 50.0);

    // ─────────────────────────────────────────────────────────────
    private final String emoji;
    private final int weight;          // Peso no sorteio ponderado
    private final double payoutMult;   // Multiplicador do pagamento quando 3x seguidos

    SlotSymbol(String emoji, int weight, double payoutMult) {
        this.emoji      = emoji;
        this.weight     = weight;
        this.payoutMult = payoutMult;
    }

    public String getEmoji()       { return emoji; }
    public int getWeight()         { return weight; }
    public double getPayoutMult()  { return payoutMult; }

    /** Soma total de pesos (usada para normalizar as probabilidades). */
    public static int totalWeight() {
        int total = 0;
        for (SlotSymbol s : values()) total += s.weight;
        return total; // = 100
    }
}
