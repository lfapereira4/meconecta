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
import br.edu.senac.meconecta.repository.UsuarioRepository;
import br.edu.senac.meconecta.service.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/agendamentos")
public class AgendamentoController {

    private final AgendamentoRepository agendamentoRepository;
    private final UsuarioRepository usuarioRepository;
    private final HistoricoAgendamentoRepository historicoRepository;
    private final UsuarioService usuarioService;

    public AgendamentoController(AgendamentoRepository agendamentoRepository,
                                  UsuarioRepository usuarioRepository,
                                  HistoricoAgendamentoRepository historicoRepository,
                                  UsuarioService usuarioService) {
        this.agendamentoRepository = agendamentoRepository;
        this.usuarioRepository = usuarioRepository;
        this.historicoRepository = historicoRepository;
        this.usuarioService = usuarioService;
    }

    // RF: aluno preenche o relato do problema e envia a solicitacao (Fluxo 1).
    @PostMapping
    public ResponseEntity<Agendamento> criar(@Valid @RequestBody AgendamentoRequest request) {
        Usuario usuario = usuarioRepository.findById(request.getUsuarioId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario nao encontrado"));

        Agendamento agendamento = new Agendamento(
                request.getDescricaoProblema(),
                request.getTipoAtendimento(),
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

    // RF: painel do NUAPE lista os chamados em tempo real (Fluxo 2).
    @GetMapping("/listar")
    public List<Agendamento> listar() {
        return agendamentoRepository.findAll();
    }

    // RF06: historico de atendimentos.
    @GetMapping("/historico")
    public List<Agendamento> historico() {
        return agendamentoRepository.findAll();
    }

    // Chamados abertos por um usuario (tela "Meus atendimentos").
    @GetMapping("/usuario/{usuarioId}")
    public List<Agendamento> listarDoUsuario(@PathVariable Long usuarioId) {
        return agendamentoRepository.findByUsuarioIdOrderByDataCriacaoDesc(usuarioId);
    }

    // Linha do tempo de um chamado: criacao, conclusao, cancelamento, com quem fez cada alteracao.
    @GetMapping("/{id}/historico")
    public List<HistoricoAgendamento> historicoDoAgendamento(@PathVariable Long id) {
        Agendamento agendamento = buscarOu404(id);
        List<HistoricoAgendamento> registros =
                historicoRepository.findByAgendamentoIdOrderByDataRegistroAscIdAsc(id);

        // Chamados criados antes do historico existir ganham o registro de criacao.
        if (registros.isEmpty()) {
            historicoRepository.save(new HistoricoAgendamento(
                    agendamento, EventoHistorico.CRIADO, null, StatusAgendamento.PENDENTE,
                    "Chamado aberto (registro anterior ao historico).",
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
                                                 @RequestBody(required = false) Map<String, Object> body) {
        Agendamento agendamento = buscarOu404(id);
        Usuario responsavel = lerResponsavel(body);
        if (responsavel.getTipo() != TipoUsuario.PROFISSIONAL) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Apenas profissionais do NUAPE podem concluir um atendimento");
        }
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

    // RF05: permite o cancelamento de um agendamento.
    @PostMapping("/{id}/cancelar")
    public ResponseEntity<Agendamento> cancelar(@PathVariable Long id,
                                                 @RequestBody(required = false) Map<String, Object> body) {
        Agendamento agendamento = buscarOu404(id);
        Usuario responsavel = lerResponsavel(body);
        boolean profissional = responsavel.getTipo() == TipoUsuario.PROFISSIONAL;
        boolean dono = agendamento.getUsuario().getId().equals(responsavel.getId());
        if (!profissional && !dono) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Voce nao pode cancelar este atendimento");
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

    private void garantirEmAberto(Agendamento agendamento) {
        if (agendamento.getStatus() == StatusAgendamento.CONCLUIDO
                || agendamento.getStatus() == StatusAgendamento.CANCELADO) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Este atendimento ja foi encerrado");
        }
    }

    private Usuario lerResponsavel(Map<String, Object> body) {
        Object valor = body == null ? null : body.get("responsavelId");
        if (valor == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "responsavelId obrigatorio");
        }
        Long idResponsavel;
        try {
            idResponsavel = Long.valueOf(valor.toString());
        } catch (NumberFormatException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "responsavelId invalido");
        }
        return usuarioRepository.findById(idResponsavel)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Responsavel nao encontrado"));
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
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Agendamento nao encontrado"));
    }
}
