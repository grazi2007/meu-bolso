
package com.meubolso.controller;

import com.meubolso.model.Categoria;
import com.meubolso.service.CategoriaService;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;

import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;

@RestController
public class CategoriaController {

    @Autowired
    private CategoriaService categoriaService;

    @GetMapping("/categorias")
    public List<Categoria> listarTodas() {
        return categoriaService.listarTodas();
    }

    @PostMapping("/categorias")
    public Categoria salvar(@Valid @RequestBody Categoria categoria) {
        return categoriaService.salvar(categoria);
    }

    @GetMapping("/categorias/{id}")
    public Categoria buscarPorId(@PathVariable Long id) {
        return categoriaService.buscarPorId(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Categoria não encontrada."
                ));
    }

    @DeleteMapping("/categorias/{id}")
    public void excluir(@PathVariable Long id) {
        categoriaService.excluir(id);
    }
}
