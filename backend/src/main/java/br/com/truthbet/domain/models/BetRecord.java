package br.com.truthbet.domain.models;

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
    private String userId;

    @Column(name = "game_type", nullable = false, length = 20)
    private String gameType;

    @Column(name = "bet_amount", nullable = false, precision = 14, scale = 2)
    private BigDecimal betAmount;

    @Column(name = "payout_amount", nullable = false, precision = 14, scale = 2)
    private BigDecimal payoutAmount;

    @Column(name = "net_result", nullable = false, precision = 14, scale = 2)
    private BigDecimal netResult;

    @Column(name = "raw_outcome", length = 255)
    private String rawOutcome;

    @Column(name = "house_edge_pct")
    private Double houseEdgePct;

    @Column(name = "educational_note", columnDefinition = "TEXT")
    private String educationalNote;

    @Column(name = "created_at", updatable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = Instant.now();
    }
}
