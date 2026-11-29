package br.edu.senac.meconecta.controller;

import br.edu.senac.meconecta.dto.AuthResponse;
import br.edu.senac.meconecta.dto.CadastroRequest;
import br.edu.senac.meconecta.dto.LoginRequest;
import br.edu.senac.meconecta.model.Usuario;
import br.edu.senac.meconecta.service.AuthService;
import br.edu.senac.meconecta.service.UsuarioAtual;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;
    private final UsuarioAtual usuarioAtual;

    public AuthController(AuthService authService, UsuarioAtual usuarioAtual) {
        this.authService = authService;
        this.usuarioAtual = usuarioAtual;
    }

    @PostMapping("/cadastro")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse cadastrar(@Valid @RequestBody CadastroRequest request) {
        return authService.cadastrar(request);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    // Devolve a conta atual (com o tipo mais recente), usado pelo site ao abrir.
    @GetMapping("/me")
    public Usuario me(@AuthenticationPrincipal Jwt jwt) {
        return usuarioAtual.de(jwt);
    }
}
