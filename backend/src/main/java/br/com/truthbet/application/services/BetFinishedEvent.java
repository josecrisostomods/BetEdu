package br.com.truthbet.application.services;

import br.com.truthbet.domain.models.SpinResult;
import org.springframework.context.ApplicationEvent;

/**
 * Evento publicado após cada aposta ser processada.
 * Observer Pattern via ApplicationEventPublisher do Spring.
 * O listener roda em thread separada (@Async) sem travar a resposta da API.
 */
public class BetFinishedEvent extends ApplicationEvent {

    private final String userId;
    private final SpinResult result;

    public BetFinishedEvent(Object source, String userId, SpinResult result) {
        super(source);
        this.userId = userId;
        this.result = result;
    }

    public String getUserId()      { return userId; }
    public SpinResult getResult()  { return result; }
}
