package com.meubolso.controller;

import com.meubolso.dto.TransacaoResponseDTO;
import com.meubolso.model.Transacao;
import com.meubolso.service.TransacaoService;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;

import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;

@RestController
public class TransacaoController {

    @Autowired
    private TransacaoService transacaoService;

    @GetMapping("/transacoes")
    public List<TransacaoResponseDTO> listarTodas() {
        return transacaoService.listarTodas();
    }

    @GetMapping("/transacoes/{id}")
    public TransacaoResponseDTO buscarPorId(@PathVariable Long id) {
        return transacaoService.buscarPorIdDTO(id);
    }

    @PostMapping("/transacoes")
    public TransacaoResponseDTO salvar(
            @Valid @RequestBody Transacao transacao) {
        return transacaoService.salvar(transacao);
    }

    @PutMapping("/transacoes/{id}")
    public TransacaoResponseDTO atualizar(
            @PathVariable Long id,
            @Valid @RequestBody Transacao transacao) {
        return transacaoService.atualizar(id, transacao);
    }

    @DeleteMapping("/transacoes/{id}")
    public void excluir(@PathVariable Long id) {
        transacaoService.excluir(id);
    }
}