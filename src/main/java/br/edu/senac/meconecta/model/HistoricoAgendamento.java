package br.edu.senac.meconecta.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Registro de cada alteracao feita em um agendamento (criacao, conclusao,
 * cancelamento), com quem fez e quando. Alimenta a linha do tempo do chamado.
 */
@Entity
@Table(name = "historico_agendamento")
public class HistoricoAgendamento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(optional = false)
    @JoinColumn(name = "agendamento_id", nullable = false)
    private Agendamento agendamento;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EventoHistorico evento;

    @Enumerated(EnumType.STRING)
    private StatusAgendamento statusAnterior;

    @Enumerated(EnumType.STRING)
    private StatusAgendamento statusNovo;

    @Column(length = 2000)
    private String observacao;

    @ManyToOne
    @JoinColumn(name = "responsavel_id")
    private Usuario responsavel;

    @Column(nullable = false)
    private LocalDateTime dataRegistro;

    public HistoricoAgendamento() {
    }

    public HistoricoAgendamento(Agendamento agendamento, EventoHistorico evento,
                                StatusAgendamento statusAnterior, StatusAgendamento statusNovo,
                                String observacao, Usuario responsavel, LocalDateTime dataRegistro) {
        this.agendamento = agendamento;
        this.evento = evento;
        this.statusAnterior = statusAnterior;
        this.statusNovo = statusNovo;
        this.observacao = observacao;
        this.responsavel = responsavel;
        this.dataRegistro = dataRegistro;
    }

    public Long getId() {
        return id;
    }

    public Agendamento getAgendamento() {
        return agendamento;
    }

    public EventoHistorico getEvento() {
        return evento;
    }

    public StatusAgendamento getStatusAnterior() {
        return statusAnterior;
    }

    public StatusAgendamento getStatusNovo() {
        return statusNovo;
    }

    public String getObservacao() {
        return observacao;
    }

    public Usuario getResponsavel() {
        return responsavel;
    }

    public LocalDateTime getDataRegistro() {
        return dataRegistro;
    }
}
