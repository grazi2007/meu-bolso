package com.meubolso.controller;

import com.meubolso.service.RelatorioService;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;

import org.springframework.beans.factory.annotation.Autowired;

import java.math.BigDecimal;
import java.util.Map;
import java.util.List;

@RestController
public class RelatorioController {

    @Autowired
    private RelatorioService relatorioService;

    @GetMapping("/relatorios/resumo")
    public Map<String, BigDecimal> obterResumo() {

        BigDecimal receitas = relatorioService.calcularReceitas();
        BigDecimal despesas = relatorioService.calcularDespesas();
        BigDecimal saldo = relatorioService.calcularSaldo();

        return Map.of(
                "totalReceitas", receitas,
                "totalDespesas", despesas,
                "saldo", saldo
        );
    }

    @GetMapping("/relatorios/despesas-categoria")
    public List<Map<String, Object>> obterDespesasPorCategoria() {

        return relatorioService.despesasPorCategoria();
    }
}