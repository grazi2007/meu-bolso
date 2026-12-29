
package com.meubolso.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.meubolso.model.TipoTransacao;

public class TransacaoResponseDTO {

    private Long id;
    private BigDecimal valor;
    private TipoTransacao tipo;
    private LocalDate data;

    private Long categoriaId;
    private String categoriaNome;
    private TipoTransacao categoriaTipo;

    public TransacaoResponseDTO(
            Long id,
            BigDecimal valor,
            TipoTransacao tipo,
            LocalDate data,
            Long categoriaId,
            String categoriaNome,
            TipoTransacao categoriaTipo) {

        this.id = id;
        this.valor = valor;
        this.tipo = tipo;
        this.data = data;
        this.categoriaId = categoriaId;
        this.categoriaNome = categoriaNome;
        this.categoriaTipo = categoriaTipo;
    }

    public Long getId() {
        return id;
    }

    public BigDecimal getValor() {
        return valor;
    }

    public TipoTransacao getTipo() {
        return tipo;
    }

    public LocalDate getData() {
        return data;
    }

    public Long getCategoriaId() {
        return categoriaId;
    }

    public String getCategoriaNome() {
        return categoriaNome;
    }

    public TipoTransacao getCategoriaTipo() {
        return categoriaTipo;
    }
}
