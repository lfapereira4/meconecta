package br.edu.senac.meconecta.repository;

import br.edu.senac.meconecta.model.HistoricoAgendamento;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HistoricoAgendamentoRepository extends JpaRepository<HistoricoAgendamento, Long> {

    List<HistoricoAgendamento> findByAgendamentoIdOrderByDataRegistroAscIdAsc(Long agendamentoId);
}
