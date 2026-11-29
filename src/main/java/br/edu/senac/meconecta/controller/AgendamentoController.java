package br.edu.senac.meconecta.controller;

import br.edu.senac.meconecta.dto.AgendamentoRequest;
import br.edu.senac.meconecta.model.Agendamento;
import br.edu.senac.meconecta.model.EventoHistorico;
import br.edu.senac.meconecta.model.HistoricoAgendamento;
import br.edu.senac.meconecta.model.StatusAgendamento;
import br.edu.senac.meconecta.model.TipoUsuario;
import br.edu.senac.meconecta.model.Usuario;
import br.edu.senac.meconecta.repository.AgendamentoRepository;
import br.edu.senac.meconecta.repository.HistoricoAgendamentoRepository;
import br.edu.senac.meconecta.service.UsuarioAtual;
import br.edu.senac.meconecta.service.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/agendamentos")
public class AgendamentoController {

    private final AgendamentoRepository agendamentoRepository;
    private final HistoricoAgendamentoRepository historicoRepository;
    private final UsuarioService usuarioService;
    private final UsuarioAtual usuarioAtual;

    public AgendamentoController(AgendamentoRepository agendamentoRepository,
                                  HistoricoAgendamentoRepository historicoRepository,
                                  UsuarioService usuarioService,
                                  UsuarioAtual usuarioAtual) {
        this.agendamentoRepository = agendamentoRepository;
        this.historicoRepository = historicoRepository;
        this.usuarioService = usuarioService;
        this.usuarioAtual = usuarioAtual;
    }

    // RF: quem esta logado preenche o relato do problema e envia a solicitacao (Fluxo 1).
    @PostMapping
    public ResponseEntity<Agendamento> criar(@Valid @RequestBody AgendamentoRequest request,
                                              @AuthenticationPrincipal Jwt jwt) {
        Usuario usuario = usuarioAtual.de(jwt);

        Agendamento agendamento = new Agendamento(
                request.descricaoProblema(),
                request.tipoAtendimento(),
                usuario
        );

        usuarioService.realizarTriagem(agendamento);

        Agendamento salvo = agendamentoRepository.save(agendamento);

        String observacao = "Chamado aberto (atendimento " + salvo.getTipoAtendimento().name().toLowerCase() + ").";
        if (salvo.getStatus() == StatusAgendamento.PRIORIDADE_ALTA) {
            observacao += " A triagem classificou o relato como prioridade alta.";
        }
        historicoRepository.save(new HistoricoAgendamento(
                salvo, EventoHistorico.CRIADO, null, salvo.getStatus(),
                observacao, usuario, salvo.getDataCriacao()));

        return ResponseEntity.ok(salvo);
    }

    // RF: painel do NUAPE lista os chamados (Fluxo 2). Somente profissionais.
    @GetMapping("/listar")
    public List<Agendamento> listar(@AuthenticationPrincipal Jwt jwt) {
        usuarioAtual.exigir(jwt, TipoUsuario.PROFISSIONAL);
        return agendamentoRepository.findAll();
    }

    // RF06: historico de atendimentos. Somente profissionais.
    @GetMapping("/historico")
    public List<Agendamento> historico(@AuthenticationPrincipal Jwt jwt) {
        usuarioAtual.exigir(jwt, TipoUsuario.PROFISSIONAL);
        return agendamentoRepository.findAll();
    }

    // Chamados abertos por quem esta logado (tela "Meus atendimentos").
    @GetMapping("/meus")
    public List<Agendamento> meus(@AuthenticationPrincipal Jwt jwt) {
        Usuario usuario = usuarioAtual.de(jwt);
        return agendamentoRepository.findByUsuarioIdOrderByDataCriacaoDesc(usuario.getId());
    }

    // Linha do tempo de um chamado. Quem abriu o chamado ou um profissional pode ver.
    @GetMapping("/{id}/historico")
    public List<HistoricoAgendamento> historicoDoAgendamento(@PathVariable Long id,
                                                              @AuthenticationPrincipal Jwt jwt) {
        Usuario usuario = usuarioAtual.de(jwt);
        Agendamento agendamento = buscarOu404(id);
        if (!podeAcessar(usuario, agendamento)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Você não tem acesso a este atendimento.");
        }

        List<HistoricoAgendamento> registros =
                historicoRepository.findByAgendamentoIdOrderByDataRegistroAscIdAsc(id);

        // Chamados criados antes do historico existir ganham o registro de criacao.
        if (registros.isEmpty()) {
            historicoRepository.save(new HistoricoAgendamento(
                    agendamento, EventoHistorico.CRIADO, null, StatusAgendamento.PENDENTE,
                    "Chamado aberto (registro anterior ao histórico).",
                    agendamento.getUsuario(), agendamento.getDataCriacao()));
            if (agendamento.getStatus() == StatusAgendamento.CONCLUIDO
                    && agendamento.getDataConclusao() != null) {
                historicoRepository.save(new HistoricoAgendamento(
                        agendamento, EventoHistorico.CONCLUIDO, StatusAgendamento.PENDENTE,
                        StatusAgendamento.CONCLUIDO, agendamento.getObservacoesConclusao(),
                        null, agendamento.getDataConclusao()));
            }
            registros = historicoRepository.findByAgendamentoIdOrderByDataRegistroAscIdAsc(id);
        }
        return registros;
    }

    // RF: profissional do NUAPE clica em "Concluir" (Fluxo 2).
    @PostMapping("/{id}/concluir")
    public ResponseEntity<Agendamento> concluir(@PathVariable Long id,
                                                 @RequestBody(required = false) Map<String, Object> body,
                                                 @AuthenticationPrincipal Jwt jwt) {
        Usuario responsavel = usuarioAtual.exigir(jwt, TipoUsuario.PROFISSIONAL);
        Agendamento agendamento = buscarOu404(id);
        garantirEmAberto(agendamento);

        StatusAgendamento anterior = agendamento.getStatus();
        String observacoes = lerTexto(body, "observacoesConclusao");

        agendamento.setStatus(StatusAgendamento.CONCLUIDO);
        agendamento.setDataConclusao(LocalDateTime.now());
        agendamento.setObservacoesConclusao(observacoes);
        Agendamento salvo = agendamentoRepository.save(agendamento);

        historicoRepository.save(new HistoricoAgendamento(
                salvo, EventoHistorico.CONCLUIDO, anterior, StatusAgendamento.CONCLUIDO,
                observacoes, responsavel, salvo.getDataConclusao()));
        return ResponseEntity.ok(salvo);
    }

    // RF05: permite o cancelamento de um agendamento (por quem abriu ou por um profissional).
    @PostMapping("/{id}/cancelar")
    public ResponseEntity<Agendamento> cancelar(@PathVariable Long id,
                                                 @RequestBody(required = false) Map<String, Object> body,
                                                 @AuthenticationPrincipal Jwt jwt) {
        Usuario responsavel = usuarioAtual.de(jwt);
        Agendamento agendamento = buscarOu404(id);
        if (!podeAcessar(responsavel, agendamento)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Você não pode cancelar este atendimento.");
        }
        garantirEmAberto(agendamento);

        StatusAgendamento anterior = agendamento.getStatus();
        agendamento.setStatus(StatusAgendamento.CANCELADO);
        Agendamento salvo = agendamentoRepository.save(agendamento);

        historicoRepository.save(new HistoricoAgendamento(
                salvo, EventoHistorico.CANCELADO, anterior, StatusAgendamento.CANCELADO,
                lerTexto(body, "motivo"), responsavel, LocalDateTime.now()));
        return ResponseEntity.ok(salvo);
    }

    private boolean podeAcessar(Usuario usuario, Agendamento agendamento) {
        return usuario.getTipo() == TipoUsuario.PROFISSIONAL
                || agendamento.getUsuario().getId().equals(usuario.getId());
    }

    private void garantirEmAberto(Agendamento agendamento) {
        if (agendamento.getStatus() == StatusAgendamento.CONCLUIDO
                || agendamento.getStatus() == StatusAgendamento.CANCELADO) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Este atendimento já foi encerrado.");
        }
    }

    private String lerTexto(Map<String, Object> body, String chave) {
        Object valor = body == null ? null : body.get(chave);
        if (valor == null || valor.toString().isBlank()) {
            return null;
        }
        return valor.toString().trim();
    }

    private Agendamento buscarOu404(Long id) {
        return agendamentoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Atendimento não encontrado."));
    }
}
