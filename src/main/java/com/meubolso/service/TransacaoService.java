
package com.meubolso.service;

import com.meubolso.dto.TransacaoResponseDTO;
import com.meubolso.model.Transacao;
import com.meubolso.model.Categoria;
import com.meubolso.repository.TransacaoRepository;
import com.meubolso.repository.CategoriaRepository;
import com.meubolso.exception.RecursoNaoEncontradoException;

import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;
import java.util.Optional;

@Service
public class TransacaoService {

    @Autowired
    private TransacaoRepository transacaoRepository;

    @Autowired
    private CategoriaRepository categoriaRepository;

    private TransacaoResponseDTO converterParaDTO(Transacao transacao) {

        return new TransacaoResponseDTO(
                transacao.getId(),
                transacao.getValor(),
                transacao.getTipo(),
                transacao.getData(),
                transacao.getCategoria().getId(),
                transacao.getCategoria().getNome(),
                transacao.getCategoria().getTipo()
        );
    }

    public List<TransacaoResponseDTO> listarTodas() {

        return transacaoRepository.findAll()
                .stream()
                .map(this::converterParaDTO)
                .toList();
    }

    public TransacaoResponseDTO buscarPorIdDTO(Long id) {

        Transacao transacao = transacaoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException(
                        "Transação não encontrada."
                ));

        return converterParaDTO(transacao);
    }

    public TransacaoResponseDTO salvar(Transacao transacao) {

        Categoria categoria = categoriaRepository
                .findById(transacao.getCategoria().getId())
                .orElseThrow(() -> new RecursoNaoEncontradoException(
                        "Categoria não encontrada."
                ));

        if (!transacao.getTipo().equals(categoria.getTipo())) {
            throw new IllegalArgumentException(
                    "O tipo da transação não corresponde ao tipo da categoria."
            );
        }

        transacao.setCategoria(categoria);

        Transacao transacaoSalva = transacaoRepository.save(transacao);

        return converterParaDTO(transacaoSalva);
    }

    public TransacaoResponseDTO atualizar(
            Long id, Transacao dadosAtualizados) {

        Transacao transacaoExistente = transacaoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException(
                        "Transação não encontrada."
                ));

        Categoria categoria = categoriaRepository
                .findById(dadosAtualizados.getCategoria().getId())
                .orElseThrow(() -> new RecursoNaoEncontradoException(
                        "Categoria não encontrada."
                ));

        if (!dadosAtualizados.getTipo().equals(categoria.getTipo())) {
            throw new IllegalArgumentException(
                    "O tipo da transação não corresponde ao tipo da categoria."
            );
        }

        transacaoExistente.setValor(dadosAtualizados.getValor());
        transacaoExistente.setTipo(dadosAtualizados.getTipo());
        transacaoExistente.setData(dadosAtualizados.getData());
        transacaoExistente.setCategoria(categoria);

        Transacao transacaoAtualizada =
                transacaoRepository.save(transacaoExistente);

        return converterParaDTO(transacaoAtualizada);
    }

    public void excluir(Long id) {

        if (!transacaoRepository.existsById(id)) {
            throw new RecursoNaoEncontradoException(
                    "Transação não encontrada."
            );
        }

        transacaoRepository.deleteById(id);
    }

    public Optional<Transacao> buscarPorId(Long id) {
        return transacaoRepository.findById(id);
    }
}
