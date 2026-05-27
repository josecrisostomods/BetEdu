package br.com.truthbet.infrastructure.listeners;

import br.com.truthbet.application.services.BetFinishedEvent;
import br.com.truthbet.domain.models.SpinResult;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

/**
 * Listener assíncrono que analisa gatilhos psicológicos após cada aposta.
 *
 * Executa em thread separada (@Async) para não penalizar o tempo de resposta
 * da API de apostas (requisito de performance iGaming: < 200ms por resposta).
 *
 * Aqui poderíamos:
 *  - Salvar gatilhos na tabela `psychological_triggers` (Supabase)
 *  - Enviar WebSocket push ao frontend com a nota educacional
 *  - Acionar alertas de jogo responsável para usuários de alto risco
 */
@Component
public class PsychologicalTriggerListener {

    private static final Logger log = LoggerFactory.getLogger(PsychologicalTriggerListener.class);

    @Async
    @EventListener
    public void onBetFinished(BetFinishedEvent event) {
        SpinResult result = event.getResult();
        String userId     = event.getUserId();

        // Log educacional (em produção: persistir em psychological_triggers)
        if (!result.isWon()) {
            log.info("[PSYCH-TRIGGER] userId={} perdeu em {} | net={} | nota={}",
                userId, result.getGameType(),
                result.getNetResult(),
                result.getEducationalNote().substring(0, Math.min(80, result.getEducationalNote().length()))
            );
        }

        // Detectar perda consecutiva alta (candidato a intervenção)
        if (result.getNetResult().doubleValue() < -100.0) {
            log.warn("[PSYCH-TRIGGER] ALERTA: userId={} perdeu mais de R$100 em uma única aposta!", userId);
            // TODO: Salvar em `psychological_triggers` e notificar via WebSocket
        }
    }
}
