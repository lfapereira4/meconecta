package br.edu.senac.meconecta.dto;

import br.edu.senac.meconecta.model.TipoUsuario;
import jakarta.validation.constraints.NotNull;

public record AlterarTipoRequest(
        @NotNull(message = "Informe o tipo da conta.")
        TipoUsuario tipo
) {
}
