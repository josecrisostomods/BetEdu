package br.com.betedu.domain.models;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/**
 * Entidade JPA que persiste cada aposta no Supabase (PostgreSQL).
 * Mapeada para a tabela `bets_history` definida em init.sql.
 */
@Entity
@Table(name = "bets_history")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BetRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(name = "game_type", nullable = false, length = 50)
    private String gameType;

    @Column(name = "bet_amount", nullable = false, precision = 15, scale = 2)
    private BigDecimal betAmount;

    @Column(name = "result", nullable = false, length = 20)
    private String result;

    @Column(name = "multiplier", nullable = false, precision = 10, scale = 2)
    private BigDecimal multiplier;

    @Column(name = "pnl", nullable = false, precision = 15, scale = 2)
    private BigDecimal pnl;

    @Column(name = "balance_after", nullable = false, precision = 15, scale = 2)
    private BigDecimal balanceAfter;

    @Column(name = "created_at", updatable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = Instant.now();
    }
}
