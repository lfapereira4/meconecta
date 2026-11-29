package br.edu.senac.meconecta.dto;

import br.edu.senac.meconecta.model.TipoAtendimento;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// Quem esta solicitando vem do token de login, nao do corpo da requisicao.
public record AgendamentoRequest(
        @NotBlank(message = "Descreva o problema.")
        @Size(max = 2000, message = "A descrição pode ter no máximo 2000 caracteres.")
        String descricaoProblema,

        @NotNull(message = "Escolha o tipo de atendimento.")
        TipoAtendimento tipoAtendimento
) {
}
