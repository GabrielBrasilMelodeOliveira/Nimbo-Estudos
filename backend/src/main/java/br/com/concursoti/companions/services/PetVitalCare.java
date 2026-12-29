package br.com.concursoti.companions.services;

import br.com.concursoti.companions.entities.PetCompanion;
import java.time.*;
import org.springframework.stereotype.Component;

/** Server-clock lifecycle. Presence can reward care, never study experience. */
@Component
public class PetVitalCare {

  public static final Duration TRAINING_DURATION = Duration.ofMinutes(30);
  public static final Duration SLEEP_DURATION = Duration.ofHours(8);
  private static final Duration PRESENCE_GAP = Duration.ofSeconds(45);
  private final Clock clock;

  public PetVitalCare(Clock clock) {
    this.clock = clock;
  }

  public record VitalView(
    int capacity,
    int satiety,
    int energy,
    int readiness,
    int carePoints,
    int completedCycles,
    String activity,
    long trainingSeconds,
    long trainingRequiredSeconds,
    boolean trainingPresent,
    Instant sleepUntil,
    Instant eatingUntil,
    Instant trainedAt,
    Instant wokeAt,
    boolean exhausted,
    boolean canTrain,
    boolean canEat,
    boolean canRest,
    String trainHint,
    String eatHint,
    String restHint,
    String deathCause
  ) {}

  static int capacity(PetCompanion pet) {
    return 100 + Math.min(20, Math.max(0, pet.xp) / 100);
  }

  void adjustForLevel(PetCompanion pet, int previousCapacity) {
    int max = capacity(pet);
    int gain = Math.max(0, max - previousCapacity);
    if (max == previousCapacity) return;
    pet.satiety = Math.min(max, pet.satiety + gain);
    pet.stamina = Math.min(max, pet.stamina + gain);
    pet.readiness = Math.min(max, pet.readiness + gain);

    pet.energy = rounded(pet.stamina);
  }

  public void initialize(PetCompanion pet) {
    if (pet.vitalsUpdatedAt != null) return;
    pet.satiety = 80.0;
    pet.stamina = 80.0;
    pet.readiness = 80.0;
    pet.vitalsUpdatedAt = clock.instant();
  }

  public void evaluate(PetCompanion pet) {
    initialize(pet);
    pet.criticalSince = null; // Retire pending deadlines from older versions.
    Instant now = clock.instant();
    if (pet.diedAt != null) {
      pet.energy = 0;
      return;
    }
    Instant from = pet.vitalsUpdatedAt;
    if (pet.sleepUntil != null) {
      if (now.isBefore(pet.sleepUntil)) {
        pet.vitalsUpdatedAt = now;
        pet.energy = rounded(pet.stamina);
        return;
      }
      from = pet.sleepUntil;
      pet.wokeAt = pet.sleepUntil;
      pet.sleepUntil = null;
      pet.sleepStartedAt = null;
      pet.stamina = (double) capacity(pet);
      pet.satiety = Math.max(60, pet.satiety);
      pet.readiness = Math.max(70, pet.readiness);

      pet.carePoints += 10;
      pet.completedCareCycles++;
    }
    if (!Boolean.TRUE.equals(pet.active)) {
      // Reserve companions keep their vital state; daily study rules still apply.
      pet.trainingHeartbeatAt = null;
      pet.vitalsUpdatedAt = now;
      pet.energy = rounded(pet.stamina);
      return;
    }
    double elapsedHours = Math.max(
      0,
      Duration.between(from, now).toMillis() / 3_600_000.0
    );
    pet.satiety = Math.max(0, pet.satiety - elapsedHours * 2);
    pet.stamina = Math.max(0, pet.stamina - elapsedHours * 1.5);
    pet.readiness = Math.max(0, pet.readiness - elapsedHours);
    pet.vitalsUpdatedAt = now;
    pet.energy = rounded(pet.stamina);
  }

  // Each day's progress pays only the difference from its highest rewarded tier.
  static void rewardStudy(PetCompanion pet, LocalDate today, String outcome) {
    if (
      pet.diedAt != null ||
      !Boolean.TRUE.equals(pet.active) ||
      pet.vitalsUpdatedAt == null
    ) return;
    int target = switch (outcome) {
      case "COMPLETE" -> 40;
      case "PARTIAL" -> 20;
      default -> 0;
    };
    int paid = today.equals(pet.studyBonusDate) ? pet.studyBonusPoints : 0;
    if (target <= paid) return;
    int gain = target - paid;
    int max = capacity(pet);
    pet.satiety = Math.min(max, pet.satiety + gain);
    pet.stamina = Math.min(max, pet.stamina + gain);
    pet.readiness = Math.min(max, pet.readiness + gain);
    pet.energy = rounded(pet.stamina);
    pet.studyBonusDate = today;
    pet.studyBonusPoints = target;
  }

  public VitalView view(PetCompanion pet) {
    evaluate(pet);
    Instant now = clock.instant();
    boolean available = pet.diedAt == null && Boolean.TRUE.equals(pet.active);
    boolean sleeping = pet.sleepUntil != null;
    boolean training = pet.trainingStartedAt != null;
    boolean eating = pet.eatingUntil != null && now.isBefore(pet.eatingUntil);
    boolean trainingCooldown =
      pet.trainingCompletedAt != null &&
      now.isBefore(pet.trainingCompletedAt.plus(Duration.ofHours(8)));
    boolean mealCooldown =
      pet.lastFedAt != null &&
      now.isBefore(pet.lastFedAt.plus(Duration.ofHours(4)));
    boolean canTrain =
      available &&
      !sleeping &&
      !eating &&
      !trainingCooldown &&
      pet.stamina >= 20 &&
      pet.satiety >= 20;
    boolean canEat =
      available && !sleeping && !training && !eating && !mealCooldown;
    boolean canRest =
      available &&
      !sleeping &&
      !training &&
      !eating &&
      pet.trainedSinceRest &&
      pet.fedSinceRest;
    String activity =
      pet.diedAt != null
        ? "DEAD"
        : sleeping
          ? "SLEEPING"
          : training
            ? "TRAINING"
            : eating
              ? "EATING"
              : "IDLE";
    String trainHint = sleeping
      ? "Oito horas de sono. Nada de acordar a coruja!"
      : training
        ? "30 minutos com a aba visível; sair pausa o treino."
        : trainingCooldown
          ? "Próximo treino oito horas após o último."
          : pet.stamina < 20 || pet.satiety < 20
            ? "Coma ou descanse: energia e saciedade precisam ter pelo menos 20 pontos."
            : "30 min de presença: preparo cheio e +20 pontos de cuidado.";
    String eatHint = sleeping
      ? "A pizza espera a coruja acordar."
      : training
        ? "Termine o treino antes da pizza."
        : mealCooldown
          ? "Uma pizza a cada quatro horas."
          : "Enche a saciedade e recupera 25 de energia.";
    String restHint = sleeping
      ? "O sono termina mesmo com o site fechado."
      : !pet.trainedSinceRest || !pet.fedSinceRest
        ? !pet.trainedSinceRest && !pet.fedSinceRest
          ? "Para dormir: conclua um treino e coma."
          : !pet.trainedSinceRest
            ? "Para dormir: falta concluir um treino."
            : "Para dormir: falta comer após o último descanso."
        : "8 h de sono: energia cheia e +10 pontos de cuidado.";
    return new VitalView(
      capacity(pet),
      rounded(pet.satiety),
      rounded(pet.stamina),
      rounded(pet.readiness),
      pet.carePoints,
      pet.completedCareCycles,
      activity,
      pet.trainingElapsedMillis / 1000,
      TRAINING_DURATION.toSeconds(),
      pet.trainingHeartbeatAt != null &&
        Duration.between(pet.trainingHeartbeatAt, now).compareTo(
          PRESENCE_GAP
        ) <= 0,
      pet.sleepUntil,
      pet.eatingUntil,
      pet.trainingCompletedAt,
      pet.wokeAt,
      pet.diedAt == null &&
        (pet.satiety == 0 || pet.stamina == 0 || pet.readiness == 0),
      canTrain && !training,
      canEat,
      canRest,
      trainHint,
      eatHint,
      restHint,
      pet.deathCause
    );
  }

  public void interact(PetCompanion pet, String action) {
    VitalView state = view(pet);
    if (pet.diedAt != null) throw new IllegalArgumentException(
      "Esta jornada terminou. Recomece uma vida para cuidar da coruja."
    );
    Instant now = clock.instant();
    switch (action) {
      case "TRAIN" -> {
        if (!state.canTrain()) throw new IllegalArgumentException(
          state.trainHint()
        );
        pet.trainingStartedAt = now;
        pet.trainingHeartbeatAt = now;
        pet.trainingElapsedMillis = 0;
        pet.stamina -= 10;
        pet.satiety -= 10;
      }
      case "FEED" -> {
        if (!state.canEat()) throw new IllegalArgumentException(
          state.eatHint()
        );
        pet.satiety = (double) capacity(pet);
        pet.stamina = Math.min(capacity(pet), pet.stamina + 25);
        pet.lastFedAt = now;
        pet.eatingUntil = now.plusSeconds(12);
        pet.fedSinceRest = true;
      }
      case "REST" -> {
        if (!state.canRest()) throw new IllegalArgumentException(
          state.restHint()
        );
        pet.sleepStartedAt = now;
        pet.sleepUntil = now.plus(SLEEP_DURATION);
        pet.trainedSinceRest = false;
        pet.fedSinceRest = false;
      }
      default -> throw new IllegalArgumentException(
        "Escolha treinar, comer ou descansar."
      );
    }

    pet.energy = rounded(pet.stamina);
  }

  public void presence(PetCompanion pet, boolean present) {
    evaluate(pet);
    if (
      pet.diedAt != null ||
      !Boolean.TRUE.equals(pet.active) ||
      pet.trainingStartedAt == null
    ) return;
    Instant now = clock.instant();
    if (present && pet.trainingHeartbeatAt != null) {
      Duration elapsed = Duration.between(pet.trainingHeartbeatAt, now);
      if (!elapsed.isNegative() && elapsed.compareTo(PRESENCE_GAP) <= 0) {
        pet.trainingElapsedMillis = Math.min(
          TRAINING_DURATION.toMillis(),
          pet.trainingElapsedMillis + elapsed.toMillis()
        );
      }
    }
    pet.trainingHeartbeatAt = present ? now : null;
    if (pet.trainingElapsedMillis >= TRAINING_DURATION.toMillis()) {
      pet.trainingStartedAt = null;
      pet.trainingHeartbeatAt = null;
      pet.trainingCompletedAt = now;
      pet.trainedSinceRest = true;
      pet.readiness = (double) capacity(pet);
      pet.carePoints += 20;
    }
  }

  public void restart(PetCompanion pet) {
    pet.vitalsUpdatedAt = null;

    pet.deathCause = null;
    pet.trainingStartedAt = null;
    pet.trainingHeartbeatAt = null;
    pet.trainingElapsedMillis = 0;
    pet.trainingCompletedAt = null;
    pet.lastFedAt = null;
    pet.eatingUntil = null;
    pet.sleepStartedAt = null;
    pet.sleepUntil = null;
    pet.wokeAt = null;
    pet.trainedSinceRest = false;
    pet.fedSinceRest = false;
    initialize(pet);
  }

  private static int rounded(double value) {
    return (int) Math.ceil(Math.max(0, value));
  }
}
