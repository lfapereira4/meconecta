package br.edu.senac.meconecta.service;

import br.edu.senac.meconecta.model.TipoUsuario;
import br.edu.senac.meconecta.model.Usuario;
import br.edu.senac.meconecta.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

/**
 * Descobre quem esta logado a partir do token e confere permissoes.
 * O tipo da conta e lido do banco a cada chamada, entao uma promocao feita pelo
 * administrador vale na hora, sem esperar o token antigo expirar.
 */
@Component
public class UsuarioAtual {

    private final UsuarioRepository usuarioRepository;

    public UsuarioAtual(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    public Usuario de(Jwt jwt) {
        try {
            return usuarioRepository.findById(Long.valueOf(jwt.getSubject()))
                    .orElseThrow(() -> naoAutorizado());
        } catch (NumberFormatException e) {
            throw naoAutorizado();
        }
    }

    public Usuario exigir(Jwt jwt, TipoUsuario... permitidos) {
        Usuario usuario = de(jwt);
        if (!List.of(permitidos).contains(usuario.getTipo())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Você não tem permissão para esta ação.");
        }
        return usuario;
    }

    private ResponseStatusException naoAutorizado() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sessão inválida. Entre novamente.");
    }
}
