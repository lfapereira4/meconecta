package br.edu.senac.meconecta.dto;

import br.edu.senac.meconecta.model.Usuario;

public record AuthResponse(String token, Usuario usuario) {
}
