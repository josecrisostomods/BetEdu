package br.com.truthbet.infrastructure.adapters;

import br.com.truthbet.domain.models.BetRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

/**
 * Repositório JPA para o histórico de apostas.
 * Adaptador de persistência (Hexagonal Architecture — Infrastructure layer).
 */
@Repository
public interface BetRepository extends JpaRepository<BetRecord, UUID> {

    /** Todas as apostas de um usuário, ordenadas por data decrescente. */
    List<BetRecord> findByUserIdOrderByCreatedAtDesc(String userId);

    /** Apostas de um usuário filtradas por jogo. */
    List<BetRecord> findByUserIdAndGameTypeOrderByCreatedAtDesc(String userId, String gameType);

    /**
     * Calcula o P&L total de um usuário (aggregate no banco, sem carregar todos os registros).
     * netResult = payoutAmount - betAmount (negativo = prejuízo líquido).
     */
    @Query("SELECT COALESCE(SUM(b.netResult), 0) FROM BetRecord b WHERE b.userId = :userId")
    java.math.BigDecimal sumNetResultByUserId(@Param("userId") String userId);
}
