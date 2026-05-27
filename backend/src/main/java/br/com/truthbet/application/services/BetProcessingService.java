package br.com.truthbet.application.services;

import br.com.truthbet.domain.models.BetRecord;
import br.com.truthbet.domain.models.SpinResult;
import br.com.truthbet.infrastructure.adapters.BetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Caso de Uso: Processar uma Aposta.
 *
 * Orquestra a sequência:
 *   1. Delega o cálculo matemático ao GameMathService (domínio puro, stateless)
 *   2. Persiste o resultado no banco (infrastructure)
 *   3. Publica evento assíncrono para análise de gatilhos psicológicos (Observer Pattern)
 *
 * A separação garante que a lógica matemática nunca seja "contaminada"
 * por preocupações de persistência ou infraestrutura.
 */
@Service
@RequiredArgsConstructor
public class BetProcessingService {

    private final GameMathService    gameMathService;
    private final BetRepository      betRepository;
    private final ApplicationEventPublisher eventPublisher;

    // ─────────────────────────────────────────────────────────────────────────
    // Roleta
    // ─────────────────────────────────────────────────────────────────────────

    @Transactional
    public SpinResult processRouletteBet(String userId, java.math.BigDecimal betAmount, String color) {
        // 1. Matemática pura (stateless, não conhece o userId)
        SpinResult result = gameMathService.processRouletteSpin(betAmount, color);

        // 2. Persistência
        betRepository.save(toBetRecord(userId, result));

        // 3. Dispara evento assíncrono (Observer Pattern)
        eventPublisher.publishEvent(new BetFinishedEvent(this, userId, result));

        return result;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Slots
    // ─────────────────────────────────────────────────────────────────────────

    @Transactional
    public SpinResult processSlotBet(String userId, java.math.BigDecimal betAmount) {
        SpinResult result = gameMathService.processSlotSpin(betAmount);
        betRepository.save(toBetRecord(userId, result));
        eventPublisher.publishEvent(new BetFinishedEvent(this, userId, result));
        return result;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Conversão domínio → entidade JPA
    // ─────────────────────────────────────────────────────────────────────────

    private BetRecord toBetRecord(String userId, SpinResult result) {
        return BetRecord.builder()
            .userId(userId)
            .gameType(result.getGameType())
            .betAmount(result.getBetAmount())
            .payoutAmount(result.getPayoutAmount())
            .netResult(result.getNetResult())
            .rawOutcome(result.getRawOutcome())
            .houseEdgePct(result.getHouseEdgePct())
            .educationalNote(result.getEducationalNote())
            .build();
    }
}
