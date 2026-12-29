package com.meubolso.repository;

import com.meubolso.model.Transacao;
import com.meubolso.model.TipoTransacao;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface TransacaoRepository extends JpaRepository<Transacao, Long> {

    @Query("""
            SELECT COALESCE(SUM(t.valor), 0)
            FROM Transacao t
            WHERE t.tipo = :tipo
            """)
    BigDecimal somarPorTipo(@Param("tipo") TipoTransacao tipo);

    @Query("""
            SELECT t.categoria.nome, SUM(t.valor)
            FROM Transacao t
            WHERE t.tipo = :tipo
            GROUP BY t.categoria.nome
            """)
    List<Object[]> somarPorCategoria(@Param("tipo") TipoTransacao tipo);

}