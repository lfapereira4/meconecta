package br.edu.senac.meconecta.controller;

import br.edu.senac.meconecta.dto.AlterarTipoRequest;
import br.edu.senac.meconecta.model.TipoUsuario;
import br.edu.senac.meconecta.model.Usuario;
import br.edu.senac.meconecta.repository.UsuarioRepository;
import br.edu.senac.meconecta.service.UsuarioAtual;
import jakarta.validation.Valid;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

// Gestao de contas: so o administrador lista e promove usuarios a profissional do NUAPE.
@RestController
@RequestMapping("/usuarios")
public class UsuarioController {

    private final UsuarioRepository usuarioRepository;
    private final UsuarioAtual usuarioAtual;

    public UsuarioController(UsuarioRepository usuarioRepository, UsuarioAtual usuarioAtual) {
        this.usuarioRepository = usuarioRepository;
        this.usuarioAtual = usuarioAtual;
    }

    @GetMapping
    public List<Usuario> listar(@AuthenticationPrincipal Jwt jwt) {
        usuarioAtual.exigir(jwt, TipoUsuario.ADMIN);
        return usuarioRepository.findAll(Sort.by("nome"));
    }

    // Promove um aluno a profissional (ou volta a aluno). Contas de administrador nao mudam por aqui.
    @PutMapping("/{id}/tipo")
    public Usuario alterarTipo(@PathVariable Long id,
                               @Valid @RequestBody AlterarTipoRequest request,
                               @AuthenticationPrincipal Jwt jwt) {
        usuarioAtual.exigir(jwt, TipoUsuario.ADMIN);

        if (request.tipo() == TipoUsuario.ADMIN) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Não é possível promover uma conta a administrador por aqui.");
        }

        Usuario alvo = usuarioRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado."));
        if (alvo.getTipo() == TipoUsuario.ADMIN) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "A conta de administrador não pode ser alterada.");
        }

        alvo.setTipo(request.tipo());
        return usuarioRepository.save(alvo);
    }
}
