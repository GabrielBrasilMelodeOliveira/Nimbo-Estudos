package br.com.concursoti.curriculum.repositories;

import br.com.concursoti.curriculum.entities.TopicNotebook;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TopicNotebookRepository
  extends JpaRepository<TopicNotebook, Long> {}
