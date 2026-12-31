package br.com.concursoti;

import br.com.concursoti.dailygoals.services.StudyClockConfiguration;
import java.util.TimeZone;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class ConcursoTiApplication {

  public static void main(String[] args) {
    // Mantém LocalDate.now() e o relógio das metas no mesmo dia fora do Docker.
    TimeZone.setDefault(
      TimeZone.getTimeZone(StudyClockConfiguration.STUDY_ZONE)
    );
    SpringApplication.run(ConcursoTiApplication.class, args);
  }
}
