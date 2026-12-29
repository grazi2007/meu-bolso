package com.meubolso.service;

import com.meubolso.repository.TransacaoRepository;
import com.meubolso.model.TipoTransacao;

import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Service
public class RelatorioService {

    @Autowired
    private TransacaoRepository transacaoRepository;

    public BigDecimal calcularReceitas() {

        return transacaoRepository.somarPorTipo(
                TipoTransacao.RECEITA
        );
    }

    public BigDecimal calcularDespesas() {

        return transacaoRepository.somarPorTipo(
                TipoTransacao.DESPESA
        );
    }

    public BigDecimal calcularSaldo() {

        return calcularReceitas().subtract(
                calcularDespesas()
        );
    }

    public List<Map<String, Object>> despesasPorCategoria() {

        return transacaoRepository
                .somarPorCategoria(TipoTransacao.DESPESA)
                .stream()
                .map(linha -> Map.of(
                        "categoria", linha[0],
                        "total", linha[1]
                ))
                .toList();
    }
}