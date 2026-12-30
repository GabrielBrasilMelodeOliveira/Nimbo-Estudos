package br.com.concursoti.companions.services;

import br.com.concursoti.companions.dto.CompanionAppearance;
import br.com.concursoti.companions.entities.PetCompanion;
import br.com.concursoti.companions.repositories.PetCompanionRepository;
import br.com.concursoti.companions.repositories.PetRepository;
import br.com.concursoti.companions.types.CompanionClass;
import br.com.concursoti.dailygoals.entities.DailyGoalDay;
import br.com.concursoti.dailygoals.services.DailyProgressService;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PetService {

  private final PetCompanionRepository companions;
  private final PetRepository legacy;
  private final DailyProgressService dailyProgress;
  private final PetCarePolicy carePolicy;
  private final Clock clock;
  private final PetVitalCare vitalCare;
  private static final List<String> OWLS = List.of(
    "nori",
    "luma",
    "favo",
    "brisa",
    "mimo",
    "foli",
    "fira",
    "tuca",
    "duna",
    "noa",
    "iris"
  );
  private static final List<String> HUSKIES = OWLS.stream()
    .map(id -> "husky-" + id)
    .toList();
  private static final List<String> SPECIES = java.util.stream.Stream.concat(
    OWLS.stream(),
    HUSKIES.stream()
  ).toList();

  private static final List<String> OLD_SPECIES = List.of(
    "bulbasaur",
    "charmander",
    "squirtle",
    "pikachu",
    "pidgey",
    "abra",
    "gastly",
    "dratini",
    "chikorita",
    "cyndaquil",
    "totodile"
  );

  public PetService(
    PetCompanionRepository companions,
    PetRepository legacy,
    DailyProgressService dailyProgress,
    PetCarePolicy carePolicy,
    PetVitalCare vitalCare,
    Clock clock
  ) {
    this.companions = companions;
    this.legacy = legacy;
    this.dailyProgress = dailyProgress;
    this.carePolicy = carePolicy;
    this.clock = clock;
    this.vitalCare = vitalCare;
  }

  /** Preserva XP, energia e coleção existente ao migrar do tema antigo para Nimbo. */
  private void migrate() {
    if (companions.count() == 0) {
      legacy.findById(1L).ifPresent(old -> {
        PetCompanion copy = new PetCompanion();
        copy.species = old.species;
        copy.xp = old.xp;
        copy.energy = old.energy;
        copy.lastActivity = old.lastActivity;
        copy.lastDecay = old.lastDecay;
        copy.active = true;
        companions.save(copy);
      });
    }
    List<PetCompanion> all = new ArrayList<>(companions.findAll());
    Set<String> used = new HashSet<>();
    for (PetCompanion p : all)
      if (SPECIES.contains(p.species)) used.add(p.species);
    // Preserve identities, stats and active status even for a full 22-member
    // collection. Retired skins on an existing owl simply revert to that owl.
    all.sort(Comparator.comparing(p -> p.id));
    for (PetCompanion p : all) {
      if (SPECIES.contains(p.species)) {
        if (
          p.visualSpecies != null &&
          !alternate(p.species).equals(p.visualSpecies)
        ) {
          p.visualSpecies = null;
          companions.save(p);
        }
        continue;
      }
      int oldIndex = OLD_SPECIES.indexOf(p.species);
      String desired =
        oldIndex >= 0
          ? OWLS.get(oldIndex)
          : HUSKIES.stream()
              .filter(s -> !used.contains(s))
              .findFirst()
              .orElse(null);
      if (desired == null || used.contains(desired)) desired = SPECIES.stream()
        .filter(s -> !used.contains(s))
        .findFirst()
        .orElse(null);
      if (desired != null) {
        p.species = desired;
        p.visualSpecies = null;
        companions.save(p);
        used.add(desired);
      }
    }
  }

  private PetCompanion active() {
    return companions
      .findFirstByActiveTrue()
      .orElseGet(() -> companions.findAll().stream().findFirst().orElse(null));
  }

  @Transactional
  public Map<String, Object> current() {
    // The shared daily-goal lock serializes care and XP updates before loading pets.
    List<DailyGoalDay> days = dailyProgress.synchronize();
    migrate();
    PetCompanion p = active();
    if (p == null) return null;
    return decorated(p, days);
  }

  private Map<String, Object> decorated(
    PetCompanion p,
    List<DailyGoalDay> days
  ) {
    List<PetCompanion> all = new ArrayList<>(companions.findAll());
    Map<String, Object> view = new LinkedHashMap<>(view(p, days));
    all.sort(Comparator.comparing(a -> a.id));
    view.put(
      "collection",
      all
        .stream()
        .map(member -> view(member, days))
        .toList()
    );
    long mature = all
      .stream()
      .filter(
        a -> a.diedAt == null && CompanionClass.BATTLE_MASTER.isReachedBy(a.xp)
      )
      .count();
    boolean credit = mature >= all.size(); // Mastery keeps the existing level-13 recruitment unlock.
    view.put("canAdopt", credit && all.size() < SPECIES.size());
    view.put(
      "availableSpecies",
      SPECIES.stream()
        .filter(s -> all.stream().noneMatch(a -> a.species.equals(s)))
        .toList()
    );
    view.put("totalCompanions", all.size());
    view.put(
      "classJourney",
      CompanionClass.journey(
        CompanionAppearance.from(p).path(),
        HUSKIES.contains(visualSpecies(p))
      )
    );
    view.put("collectionComplete", all.size() == SPECIES.size());
    return view;
  }

  @Transactional
  public Map<String, Object> choose(String species) {
    if (
      species == null || !SPECIES.contains(species.toLowerCase(Locale.ROOT))
    ) throw new IllegalArgumentException("Escolha um companheiro disponível.");
    // The shared daily-goal lock serializes care and XP updates before loading pets.
    List<DailyGoalDay> days = dailyProgress.synchronize();
    migrate();
    species = species.toLowerCase(Locale.ROOT);
    if (
      companions.findBySpecies(species).isPresent()
    ) throw new IllegalArgumentException(
      "Este companheiro já está na coleção."
    );
    List<PetCompanion> all = new ArrayList<>(companions.findAll());
    all.forEach(member -> {
      vitalCare.evaluate(member);
      carePolicy.evaluate(member, days);
    });
    if (
      !all.isEmpty() &&
      all
        .stream()
        .filter(
          a ->
            a.diedAt == null && CompanionClass.BATTLE_MASTER.isReachedBy(a.xp)
        )
        .count() < all.size()
    ) throw new IllegalArgumentException(
      "Alcance a quinta classe (nível 13) com todos os companheiros para recrutar outro aventureiro."
    );
    for (PetCompanion member : all) {
      member.active = false;
      companions.save(member);
    }
    PetCompanion p = new PetCompanion();
    p.species = species;
    p.obtainedAt = LocalDate.now(clock);
    p.lastActivity = p.obtainedAt;
    p.lastDecay = p.obtainedAt;
    p.active = true;
    companions.save(p);
    return decorated(p, days);
  }

  @Transactional
  public Map<String, Object> activate(Long id) {
    // The shared daily-goal lock serializes care and XP updates before loading pets.
    List<DailyGoalDay> days = dailyProgress.synchronize();
    migrate();
    PetCompanion chosen = companions
      .findById(id)
      .orElseThrow(() ->
        new IllegalArgumentException("Companheiro não encontrado na coleção.")
      );
    for (PetCompanion other : companions.findAll()) {
      vitalCare.evaluate(other);
      carePolicy.evaluate(other, days);
      other.trainingHeartbeatAt = null;
      other.active = other.id.equals(id);
      companions.save(other);
    }
    return decorated(chosen, days);
  }

  private static String visualSpecies(PetCompanion pet) {
    return pet.visualSpecies != null && SPECIES.contains(pet.visualSpecies)
      ? pet.visualSpecies
      : pet.species;
  }

  private static String alternate(String species) {
    return HUSKIES.contains(species)
      ? species.substring("husky-".length())
      : "husky-" + species;
  }

  @Transactional
  public Map<String, Object> changeVisual(Long id, String species) {
    List<DailyGoalDay> days = dailyProgress.synchronize();
    migrate();
    PetCompanion pet = companions
      .findById(id)
      .orElseThrow(() ->
        new IllegalArgumentException("Companheiro não encontrado na coleção.")
      );
    if (
      !pet.species.equals(species) && !alternate(pet.species).equals(species)
    ) throw new IllegalArgumentException("Escolha um visual disponível.");
    pet.visualSpecies = pet.species.equals(species) ? null : species;
    companions.save(pet);
    return decorated(active(), days);
  }

  @Transactional
  public Map<String, Object> customize(Long id, CompanionAppearance request) {
    if (request == null) throw new IllegalArgumentException(
      "Informe a aparência do Nimbo."
    );
    CompanionAppearance appearance = request.validated();
    List<DailyGoalDay> days = dailyProgress.synchronize();
    migrate();
    PetCompanion companion = companions
      .findById(id)
      .orElseThrow(() ->
        new IllegalArgumentException("Companheiro não encontrado na coleção.")
      );
    appearance.applyTo(companion);
    companions.save(companion);
    return decorated(companion, days);
  }

  @Transactional
  public Map<String, Object> restart(Long id) {
    return startLife(id, false);
  }

  @Transactional
  public Map<String, Object> revive(Long id) {
    return startLife(id, true);
  }

  private Map<String, Object> startLife(Long id, boolean revive) {
    // The shared daily-goal lock serializes care and XP updates before loading pets.
    List<DailyGoalDay> days = dailyProgress.synchronize();
    migrate();
    PetCompanion pet = companions.findById(id).orElseThrow();
    vitalCare.evaluate(pet);
    carePolicy.evaluate(pet, days);
    if (pet.diedAt == null) throw new IllegalArgumentException(
      "Esta vida ainda está ativa."
    );
    if (
      revive && pet.freeRevivalUsed && pet.revivalCharges <= 0
    ) throw new IllegalArgumentException(
      "Este Nimbo não tem cargas de ressurreição."
    );
    pet.previousLifeXp = pet.xp;
    if (revive) {
      if (!pet.freeRevivalUsed) pet.freeRevivalUsed = true;
      else pet.revivalCharges--;
    } else {
      pet.xp = 0;
      pet.bond = 20;
    }
    pet.missedDays = 0;
    pet.goalStreak = 0;
    pet.diedAt = null;
    pet.careStartedAt = LocalDate.now(clock);
    pet.lastCareDate = pet.careStartedAt.minusDays(1);
    pet.lastInteraction = null;
    pet.lastRest = null;
    vitalCare.restart(pet);
    companions.save(pet);
    return decorated(pet, days);
  }

  @Transactional
  public Map<String, Object> interact(String type) {
    // The shared daily-goal lock serializes care and XP updates before loading pets.
    List<DailyGoalDay> days = dailyProgress.synchronize();
    migrate();
    PetCompanion p = active();
    if (p == null) throw new IllegalArgumentException(
      "Escolha primeiro um companheiro."
    );
    if (type == null) throw new IllegalArgumentException(
      "Escolha uma interação."
    );
    vitalCare.evaluate(p);
    carePolicy.evaluate(p, days);
    vitalCare.interact(p, type.toUpperCase(Locale.ROOT));
    LocalDateTime now = LocalDateTime.now(clock);
    p.lastInteraction = now;
    p.lastActivity = LocalDate.now(clock);
    companions.save(p);
    return decorated(p, days);
  }

  @Transactional
  public Map<String, Object> presence(Long id, boolean present) {
    List<DailyGoalDay> days = dailyProgress.synchronize();
    PetCompanion companion = active();
    if (companion == null || !companion.id.equals(id)) {
      throw new IllegalArgumentException("Este companheiro não está ativo.");
    }
    vitalCare.evaluate(companion);
    carePolicy.evaluate(companion, days);
    vitalCare.presence(companion, present);
    companions.save(companion);
    return decorated(companion, days);
  }

  @Transactional
  public void awardExperience(int experiencePoints) {
    // The shared daily-goal lock serializes care and XP updates before loading pets.
    List<DailyGoalDay> days = dailyProgress.synchronize();
    migrate();
    PetCompanion p = active();
    if (p == null) return;
    vitalCare.evaluate(p);
    carePolicy.evaluate(p, days);
    if (p.diedAt != null) return;
    int previousCapacity = PetVitalCare.capacity(p);
    p.xp = Math.max(0, p.xp + experiencePoints);
    vitalCare.adjustForLevel(p, previousCapacity);
    p.lastActivity = LocalDate.now(clock);
    p.lastDecay = LocalDate.now(clock);
    companions.save(p);
  }

  private Map<String, Object> view(PetCompanion p, List<DailyGoalDay> days) {
    vitalCare.evaluate(p);
    PetCarePolicy.CareView care = carePolicy.evaluate(p, days);
    PetVitalCare.VitalView vitals = vitalCare.view(p);
    String visual = visualSpecies(p);
    CompanionAppearance appearance = CompanionAppearance.forVisual(p, visual);
    CompanionClass.CareerView career = CompanionClass.describe(
      p.xp,
      appearance.path(),
      HUSKIES.contains(visual)
    );
    Map<String, Object> out = new LinkedHashMap<>();
    out.put("serverTime", clock.instant());
    out.put("care", care);
    out.put("vitals", vitals);
    String mood = care.mood();
    if (!care.dead()) {
      if (vitals.activity().equals("SLEEPING")) mood = "tired";
      else if (vitals.satiety() < 35) mood = "hungry";
      else if (vitals.energy() < 35) mood = "tired";
      else if (vitals.readiness() < 35) mood = "angry";
    }
    out.put("mood", mood);
    out.put("message", care.message());
    out.put("id", p.id);
    out.put("species", p.species);
    out.put("visualSpecies", visual);
    out.put("alternateSpecies", alternate(visual));
    out.put(
      "alternateAppearance",
      CompanionAppearance.forVisual(p, alternate(visual))
    );
    out.put("xp", p.xp);
    out.put("energy", p.energy);
    out.put("stage", career.current().rank());
    out.put("career", career);
    out.put("appearance", appearance);
    out.put("level", 1 + p.xp / 100);
    out.put("xpWithinStage", career.experienceWithinClass());
    out.put("xpToNextStage", career.experienceToNextClass());
    out.put("bond", p.bond == null ? 20 : p.bond);
    out.put("lastInteraction", p.lastInteraction);
    out.put("lastRest", p.lastRest);
    out.put("lastActivity", p.lastActivity);
    out.put("active", p.active);
    out.put("obtainedAt", p.obtainedAt);
    return out;
  }
}
