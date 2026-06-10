package br.com.betedu.application.services;

import br.com.betedu.domain.models.BetRecord;
import br.com.betedu.domain.models.SpinResult;
import br.com.betedu.infrastructure.adapters.BetRepository;
import br.com.betedu.infrastructure.adapters.ProfileRepository;
import br.com.betedu.domain.models.Profile;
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
    private final ProfileRepository  profileRepository;
    private final ApplicationEventPublisher eventPublisher;

    // ─────────────────────────────────────────────────────────────────────────
    // Roleta
    // ─────────────────────────────────────────────────────────────────────────

    @Transactional
    public SpinResult processRouletteBet(String userId, java.math.BigDecimal betAmount, String color) {
        // 1. Matemática pura (stateless, não conhece o userId)
        SpinResult result = gameMathService.processRouletteSpin(betAmount, color);

        // 2. Persistência
        saveBetAndProfile(userId, result);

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
        saveBetAndProfile(userId, result);
        eventPublisher.publishEvent(new BetFinishedEvent(this, userId, result));
        return result;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Conversão domínio → entidade JPA
    // ─────────────────────────────────────────────────────────────────────────

    private void saveBetAndProfile(String userId, SpinResult result) {
        java.util.UUID userUuid = java.util.UUID.fromString(userId);
        Profile profile = profileRepository.findById(userUuid)
            .orElseThrow(() -> new RuntimeException("Usuário não encontrado: " + userId));

        java.math.BigDecimal newBalance = profile.getBalance().add(result.getNetResult());
        profile.setBalance(newBalance);
        profileRepository.save(profile);

        betRepository.save(toBetRecord(userUuid, result, newBalance));
    }

    private BetRecord toBetRecord(java.util.UUID userId, SpinResult result, java.math.BigDecimal balanceAfter) {
        String resultStr = result.isWon() ? "WIN" : (result.getNetResult().compareTo(java.math.BigDecimal.ZERO) == 0 ? "DRAW" : "LOSS");
        java.math.BigDecimal multiplier = java.math.BigDecimal.ONE;
        if (result.getBetAmount().compareTo(java.math.BigDecimal.ZERO) > 0) {
            multiplier = result.getPayoutAmount().divide(result.getBetAmount(), 2, java.math.RoundingMode.HALF_UP);
        }

        return BetRecord.builder()
            .userId(userId)
            .gameType(result.getGameType())
            .betAmount(result.getBetAmount())
            .result(resultStr)
            .multiplier(multiplier)
            .pnl(result.getNetResult())
            .balanceAfter(balanceAfter)
            .build();
    }
}
