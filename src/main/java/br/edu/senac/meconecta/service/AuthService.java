package br.edu.senac.meconecta.service;

import br.edu.senac.meconecta.dto.AuthResponse;
import br.edu.senac.meconecta.dto.CadastroRequest;
import br.edu.senac.meconecta.dto.LoginRequest;
import br.edu.senac.meconecta.model.TipoUsuario;
import br.edu.senac.meconecta.model.Usuario;
import br.edu.senac.meconecta.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Arrays;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Cadastro e login. Todo cadastro publico cria um ALUNO. A unica excecao sao os
 * e-mails listados em ADMIN_EMAIL, que viram ADMIN (o administrador depois promove
 * outras contas a PROFISSIONAL).
 */
@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtEncoder jwtEncoder;
    private final Set<String> emailsAdmin;
    private final long horasDeValidade;

    public AuthService(UsuarioRepository usuarioRepository,
                       PasswordEncoder passwordEncoder,
                       JwtEncoder jwtEncoder,
                       @Value("${app.admin-emails:}") String emailsAdmin,
                       @Value("${jwt.expiracao-horas:8}") long horasDeValidade) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtEncoder = jwtEncoder;
        this.horasDeValidade = horasDeValidade;
        this.emailsAdmin = Arrays.stream(emailsAdmin.split(","))
                .map(AuthService::normalizar)
                .filter(e -> !e.isEmpty())
                .collect(Collectors.toSet());
    }

    public AuthResponse cadastrar(CadastroRequest request) {
        String email = normalizar(request.email());
        if (usuarioRepository.findByEmail(email).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Já existe uma conta com esse e-mail.");
        }

        TipoUsuario tipo = emailsAdmin.contains(email) ? TipoUsuario.ADMIN : TipoUsuario.ALUNO;
        Usuario usuario = new Usuario(request.nome().trim(), email, tipo);
        usuario.setSenhaHash(passwordEncoder.encode(request.senha()));

        Usuario salvo = usuarioRepository.save(usuario);
        return new AuthResponse(gerarToken(salvo), salvo);
    }

    public AuthResponse login(LoginRequest request) {
        Usuario usuario = usuarioRepository.findByEmail(normalizar(request.email())).orElse(null);

        boolean senhaConfere = usuario != null
                && usuario.getSenhaHash() != null
                && passwordEncoder.matches(request.senha(), usuario.getSenhaHash());
        if (!senhaConfere) {
            // Mesma mensagem para e-mail inexistente e senha errada, para nao revelar quais contas existem.
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "E-mail ou senha inválidos.");
        }

        // Quem ja tinha conta antes de entrar na lista de administradores passa a ser ADMIN no proximo login.
        if (emailsAdmin.contains(usuario.getEmail()) && usuario.getTipo() != TipoUsuario.ADMIN) {
            usuario.setTipo(TipoUsuario.ADMIN);
            usuario = usuarioRepository.save(usuario);
        }

        return new AuthResponse(gerarToken(usuario), usuario);
    }

    private String gerarToken(Usuario usuario) {
        Instant agora = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("meconecta")
                .issuedAt(agora)
                .expiresAt(agora.plus(horasDeValidade, ChronoUnit.HOURS))
                .subject(String.valueOf(usuario.getId()))
                .claim("tipo", usuario.getTipo().name())
                .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        return jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }

    private static String normalizar(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }
}
