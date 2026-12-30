package br.com.concursoti;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

import br.com.concursoti.accounts.services.AccountSchemaService;
import br.com.concursoti.curriculum.entities.Discipline;
import br.com.concursoti.curriculum.repositories.DisciplineRepository;
import com.fasterxml.jackson.databind.*;
import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;
import jakarta.persistence.EntityManagerFactory;
import jakarta.persistence.Table;
import jakarta.servlet.http.Cookie;
import java.util.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.*;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.*;
import org.springframework.test.web.servlet.*;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

@SpringBootTest
@AutoConfigureMockMvc
class AuthenticationIsolationTest {

  static final EmbeddedPostgres database;

  static {
    try {
      database = EmbeddedPostgres.builder()
        .setPort(0)
        .setServerConfig("unix_socket_directories", "")
        .start();
    } catch (Exception exception) {
      throw new ExceptionInInitializerError(exception);
    }
  }

  @DynamicPropertySource
  static void databaseProperties(DynamicPropertyRegistry registry) {
    registry.add("spring.datasource.url", () ->
      database.getJdbcUrl("postgres", "postgres")
    );
    registry.add("spring.datasource.username", () -> "postgres");
    registry.add("spring.datasource.password", () -> "");
    registry.add(
      "nimbo.accounts.setup-key",
      () -> "test-only-installation-key"
    );
  }

  @Autowired
  MockMvc mvc;

  @Autowired
  ObjectMapper mapper;

  @Autowired
  DisciplineRepository disciplines;

  @Autowired
  EntityManagerFactory entities;

  @Autowired
  AccountSchemaService accountSchemas;

  @Autowired
  @Qualifier("accountJdbc")
  JdbcTemplate jdbc;

  @Test
  void accountsHavePersistentSessionsAndCompletelyIsolatedStudyAreas() throws Exception {
    // The migration must cover every existing business entity, including assets and singleton tables.
    Set<String> entityTables = new HashSet<>();
    entities
      .getMetamodel()
      .getEntities()
      .forEach(entity ->
        entityTables.add(entity.getJavaType().getAnnotation(Table.class).name())
      );
    assertEquals(entityTables, new HashSet<>(AccountSchemaService.TABLES));
    Discipline legacy = new Discipline();
    legacy.name = "Histórico do proprietário";
    legacy.color = "#3282B8";
    disciplines.save(legacy);
    Client owner = new Client();
    owner.session();
    assertTrue(owner.last.path("setupRequired").asBoolean());
    for (String endpoint : List.of(
      "disciplines",
      "topics",
      "questions",
      "study-sessions",
      "reviews",
      "mock-exams",
      "materials",
      "error-notes",
      "plan",
      "dashboard",
      "pet",
      "analytics",
      "agenda",
      "study-plan",
      "daily-progress",
      "agenda/goals",
      "edital/imports",
      "edital/template",
      "flashcards"
    ))
      owner.call(get("/api/" + endpoint), 401);
    mvc
      .perform(
        post("/api/auth/login")
          .contentType(MediaType.APPLICATION_JSON)
          .content(
            "{\"email\":\"owner@example.test\",\"password\":\"Example-password-123\"}"
          )
      )
      .andExpect(result -> assertEquals(403, result.getResponse().getStatus()));
    owner.call(
      post("/api/auth/register").content(
        json(
          Map.of(
            "name",
            "Proprietário",
            "email",
            "owner@example.test",
            "password",
            "Example-password-123",
            "setupKey",
            "wrong"
          )
        )
      ),
      403
    );
    Cookie anonymous = owner.cookie;
    String anonymousCsrf = owner.csrf;
    owner.register("owner@example.test", "test-only-installation-key");
    assertNotEquals(anonymous.getValue(), owner.cookie.getValue());
    assertTrue(owner.cookie.isHttpOnly());
    assertEquals("Lax", owner.cookie.getAttribute("SameSite"));
    mvc
      .perform(
        post("/api/disciplines")
          .cookie(owner.cookie)
          .header("X-CSRF-TOKEN", anonymousCsrf)
          .contentType(MediaType.APPLICATION_JSON)
          .content(json(Map.of("name", "Token antigo", "color", "#3282B8")))
      )
      .andExpect(result -> assertEquals(403, result.getResponse().getStatus()));
    assertTrue(owner.last.path("user").path("legacyOwner").asBoolean());
    owner.call(get("/api/disciplines"), 200);
    assertEquals(
      "Histórico do proprietário",
      owner.last.get(0).path("name").asText()
    );
    owner.call(
      post("/api/disciplines").content(
        json(Map.of("name", "Só da primeira conta", "color", "#3282B8"))
      ),
      200
    );
    long ownerOnlyId = owner.last.path("id").asLong();
    owner.call(
      post("/api/topics").content(
        json(Map.of("disciplineId", ownerOnlyId, "title", "Assunto privado"))
      ),
      200
    );
    long ownerTopic = owner.last.path("id").asLong();
    verifyMaterials(owner, ownerTopic);
    verifyAdaptivePlan(owner, ownerTopic);
    String notebook = "/api/topics/" + ownerTopic + "/notebook";
    owner.call(get(notebook), 200);
    assertTrue(owner.last.path("content").asText().isEmpty());
    owner.call(put(notebook).content(json(Map.of("content", "Rascunho"))), 200);
    long revision = owner.last.path("revision").asLong();
    owner.call(put(notebook).content(json(Map.of("content", "Minhas notas", "revision", revision))), 200);
    owner.call(put(notebook).content(json(Map.of("content", "Antigo", "revision", revision))), 409);
    owner.call(put(notebook).content(json(Map.of("content", "a".repeat(100001)))), 400);
    owner.call(
      post("/api/flashcards/manual").content(
        json(
          Map.of(
            "title",
            "Privado",
            "question",
            "Segredo",
            "answer",
            "Resposta",
            "disciplineId",
            ownerOnlyId,
            "topicId",
            ownerTopic
          )
        )
      ),
      201
    );
    long card = owner.last.path("id").asLong();
    owner.call(get("/api/flashcards/pending"), 200);
    assertEquals(1, owner.last.path("total").asInt());
    assertEquals(1, owner.last.path("byTopic").path(String.valueOf(ownerTopic)).asInt());
    owner.call(post("/api/flashcards/manual/" + card + "/review").content(
      json(Map.of("rating", "GOOD", "expectedRevision", 0))), 200);
    owner.call(get("/api/flashcards/pending"), 200);
    assertEquals(0, owner.last.path("total").asInt(-1));
    assertTrue(owner.last.path("nextDue").isTextual());
    owner.call(post("/api/flashcards/manual/" + card + "/undo").content(
      json(Map.of("expectedRevision", 1))), 200);
    String assetId = UUID.randomUUID().toString();
    jdbc.update(
      "insert into public.stored_assets(id, original_name,media_type,size_bytes,created_at) values(?, 'private.png','image/png',3,now())",
      assetId
    );
    jdbc.update(
      "insert into public.asset_blobs(id,content) values(?,?)",
      assetId,
      new byte[] { 1, 2, 3 }
    );

    Client second = new Client();
    second.session();
    assertFalse(second.last.path("setupRequired").asBoolean());
    second.register("second@example.test", "");
    second.call(get("/api/disciplines"), 200);
    assertEquals(0, second.last.size());
    second.call(get("/api/flashcards/pending"), 200);
    assertEquals(0, second.last.path("total").asInt(-1));
    second.call(get("/api/flashcards"), 200);
    assertEquals(0, second.last.size());
    second.call(get("/api/uploads/" + assetId + "/content"), 400);
    second.call(
      post("/api/topics").content(
        json(
          Map.of("disciplineId", ownerOnlyId, "title", "Tentativa de vínculo")
        )
      ),
      404
    );
    second.call(delete("/api/topics/" + ownerTopic), 404);
    second.call(get(notebook), 404);
    second.call(put(notebook).content(json(Map.of("content", "Outra conta"))), 404);
    second.call(
      post("/api/disciplines").content(
        json(Map.of("name", "Segunda conta", "color", "#BBE1FA"))
      ),
      200
    );
    long secondDiscipline = second.last.path("id").asLong();
    second.call(
      post("/api/topics").content(
        json(
          Map.of(
            "disciplineId",
            secondDiscipline,
            "title",
            "Assunto da segunda conta"
          )
        )
      ),
      200
    );
    String secondNotebook = "/api/topics/" + second.last.path("id").asLong() + "/notebook";
    second.call(get(secondNotebook), 200);
    assertEquals("", second.last.path("content").asText());
    second.call(put(secondNotebook).content(json(Map.of("content", "Privado"))), 200);
    second.call(get("/api/topics"), 200);
    assertEquals(
      "Segunda conta",
      second.last.get(0).path("discipline").path("name").asText()
    );
    for (String endpoint : List.of(
      "plan",
      "dashboard",
      "analytics",
      "pet",
      "daily-progress",
      "agenda/goals",
      "study-plan"
    ))
      second.call(get("/api/" + endpoint), 200);
    // Maintenance uses bulk JPQL deletes: these must never reach another schema.
    second.call(
      post("/api/maintenance/clear").content(
        json(Map.of("scope", "all", "confirmation", "EXCLUIR"))
      ),
      200
    );
    second.call(get("/api/topics"), 200);
    assertEquals(0, second.last.size());
    owner.call(get(notebook), 200);
    assertEquals("Minhas notas", owner.last.path("content").asText());
    owner.call(get("/api/topics"), 200);
    assertEquals(1, owner.last.size());
    owner.call(get("/api/flashcards"), 200);
    assertEquals(1, owner.last.size());
    owner.call(get("/api/uploads/" + assetId + "/content"), 200);
    // Care sessions and additive upgrades must stay in the authenticated account too.
    owner.call(post("/api/pet").content(json(Map.of("species", "nori"))), 200);
    long ownerPet = owner.last.path("id").asLong();
    owner.call(
      post("/api/pet/interact").content(json(Map.of("action", "TRAIN"))),
      200
    );
    owner.call(
      post("/api/pet/" + ownerPet + "/presence").content(
        json(Map.of("present", true))
      ),
      200
    );
    assertEquals(
      "TRAINING",
      owner.last.path("vitals").path("activity").asText()
    );
    assertEquals(0, owner.last.path("xp").asInt());
    second.call(get("/api/pet"), 200);
    assertTrue(second.last.isNull());
    second.call(
      post("/api/pet").content(json(Map.of("species", "husky-nori"))),
      200
    );
    assertEquals("husky-nori", second.last.path("visualSpecies").asText());
    assertEquals(21, second.last.path("availableSpecies").size());
    assertEquals(
      "#52789F",
      second.last.at("/appearance/featherColor").asText()
    );
    assertEquals("nori", second.last.at("/alternateSpecies").asText());
    assertEquals(
      "Husky Viajante",
      second.last.at("/career/current/name").asText()
    );
    second.call(
      post("/api/pet/interact").content(json(Map.of("action", "FEED"))),
      200
    );
    assertEquals(
      "EATING",
      second.last.path("vitals").path("activity").asText()
    );
    owner.call(get("/api/pet"), 200);
    assertEquals(
      "TRAINING",
      owner.last.path("vitals").path("activity").asText()
    );
    owner.call(
      put("/api/pet/" + ownerPet + "/appearance").content(
        json(
          Map.of(
            "path",
            "MAGE",
            "featherColor",
            "#55BDD5",
            "scarfColor",
            "#17475F",
            "eyeColor",
            "#244B62",
            "headAccessory",
            "H_WIZARD_BLUE",
            "bodyAccessory",
            "B_BLUE",
            "weaponAccessory",
            "W_STAFF_MAGE",
            "offhandAccessory",
            "S_KNIGHT_BLUE"
          )
        )
      ),
      200
    );
    String visual = "/api/pet/" + ownerPet + "/visual";
    owner.call(
      put(visual).content(json(Map.of("species", "desconhecido"))),
      400
    );
    owner.call(put(visual).content(json(Map.of("species", "husky-nori"))), 200);
    owner.call(get("/api/pet"), 200);
    assertEquals("nori", owner.last.path("species").asText());
    assertEquals("husky-nori", owner.last.path("visualSpecies").asText());
    assertEquals(
      "husky-nori",
      owner.last.at("/collection/0/visualSpecies").asText()
    );
    assertEquals(
      "Husky Viajante",
      owner.last.at("/career/current/name").asText()
    );
    assertEquals("Mago", owner.last.at("/classJourney/2/name").asText());
    assertEquals("TRAINING", owner.last.at("/vitals/activity").asText());
    assertFalse(owner.last.path("canAdopt").asBoolean());
    owner.call(put(visual).content(json(Map.of("species", "nori"))), 200);
    owner.call(get("/api/pet"), 200);
    assertEquals("nori", owner.last.path("visualSpecies").asText());
    assertEquals("Mago", owner.last.at("/classJourney/2/name").asText());
    assertEquals(
      "W_STAFF_MAGE",
      owner.last.path("appearance").path("weaponAccessory").asText()
    );
    assertEquals(
      "S_KNIGHT_BLUE",
      owner.last.path("appearance").path("offhandAccessory").asText()
    );
    assertEquals(0, owner.last.path("xp").asInt());
    assertEquals(
      "TRAINING",
      owner.last.path("vitals").path("activity").asText()
    );
    second.call(get("/api/pet"), 200);
    assertEquals(
      "AUTO",
      second.last.path("appearance").path("weaponAccessory").asText()
    );
    String secondSchema = jdbc.queryForObject(
      "select schema_name from public.nimbo_accounts where email='second@example.test'",
      String.class
    );
    jdbc.execute(
      "alter table " +
        secondSchema +
        ".pet_companions drop column care_points, drop column visual_species, drop column fur_color, drop column husky_scarf_color, drop column husky_eye_color"
    );
    jdbc.execute(
      "alter table " +
        secondSchema +
        ".pet_companions drop column weapon_accessory, drop column offhand_accessory"
    );
    accountSchemas.synchronize(secondSchema);
    accountSchemas.synchronize(secondSchema);
    second.call(get("/api/pet"), 200);
    assertEquals("husky-nori", second.last.path("visualSpecies").asText());
    // Simulate a populated older collection with two retired identities, a
    // conflicting occupied slot and a cosmetic override on the original owl.
    long activeId = second.last.path("id").asLong();
    jdbc.execute(
      "update " +
        secondSchema +
        ".pet_companions set species='jade',xp=1450,bond=62,revival_charges=2"
    );
    jdbc.execute(
      "insert into " +
        secondSchema +
        ".pet_companions (species,visual_species,xp,energy,active) values ('nori','atlas',390,82,false), ('husky-nori',null,10,80,false), ('atlas',null,210,81,false)"
    );
    second.call(get("/api/pet"), 200);
    second.call(get("/api/pet"), 200);
    assertEquals(activeId, second.last.path("id").asLong());
    assertEquals("husky-luma", second.last.path("species").asText());
    assertEquals(1450, second.last.path("xp").asInt());
    assertEquals(62, second.last.path("bond").asInt());
    assertEquals(2, second.last.at("/care/revival/charges").asInt());
    assertEquals(
      "nori",
      second.last.at("/collection/1/visualSpecies").asText()
    );
    assertEquals(
      "husky-nori",
      second.last.at("/collection/2/species").asText()
    );
    assertEquals(
      "husky-favo",
      second.last.at("/collection/3/species").asText()
    );
    assertEquals(18, second.last.path("availableSpecies").size());
    second.call(post("/api/pet").content(json(Map.of("species", "jade"))), 400);
    second.call(get("/api/pet"), 200);
    assertEquals(0, second.last.path("vitals").path("carePoints").asInt());
    assertEquals(
      "AUTO",
      second.last.path("appearance").path("weaponAccessory").asText()
    );
    assertEquals(
      "AUTO",
      second.last.path("appearance").path("offhandAccessory").asText()
    );
    owner.call(get("/api/pet"), 200);
    assertEquals(
      "W_STAFF_MAGE",
      owner.last.path("appearance").path("weaponAccessory").asText()
    );
    assertEquals(
      "EATING",
      second.last.path("vitals").path("activity").asText()
    );
    // Old browser tabs cannot accidentally write to the newly selected account.
    second.call(
      post("/api/disciplines")
        .header("X-Nimbo-Account", owner.id)
        .content(json(Map.of("name", "Conta errada", "color", "#3282B8"))),
      409
    );
    assertEquals("ACCOUNT_CHANGED", second.last.path("code").asText());
    assertFalse(
      jdbc
        .queryForObject(
          "select password_hash from public.nimbo_accounts where email='owner@example.test'",
          String.class
        )
        .contains("Example-password")
    );
    assertTrue(
      jdbc.queryForObject(
        "select count(*) from public.nimbo_sessions where principal_name='owner@example.test'",
        Integer.class
      ) > 0
    );
    assertTrue(
      jdbc.queryForObject(
        "select count(*) from public.nimbo_sessions_attributes where attribute_name='SPRING_SECURITY_CONTEXT'",
        Integer.class
      ) > 0
    );
    // FK definitions must target the same account, even for lazy loading by ID.
    assertEquals(
      0,
      jdbc.queryForObject(
        "select count(*) from pg_constraint c join pg_class s on s.oid=c.conrelid join pg_namespace ns on ns.oid=s.relnamespace join pg_class t on t.oid=c.confrelid join pg_namespace nt on nt.oid=t.relnamespace where c.contype='f' and ns.nspname like 'nimbo_%' and ns.nspname<>nt.nspname",
        Integer.class
      )
    );
    Client login = new Client();
    login.session();
    login.call(
      post("/api/auth/login").content(
        json(
          Map.of("email", "owner@example.test", "password", "wrong-password")
        )
      ),
      401
    );
    login.call(
      post("/api/auth/login").content(
        json(
          Map.of(
            "email",
            "OWNER@example.test",
            "password",
            "Example-password-123"
          )
        )
      ),
      200
    );
    login.session();
    assertEquals(owner.id, login.id);
    Cookie signedIn = login.cookie;
    login.call(post("/api/auth/logout"), 204);
    mvc
      .perform(get("/api/disciplines").cookie(signedIn))
      .andExpect(result -> assertEquals(401, result.getResponse().getStatus()));
    // Reuse pooled connections in alternating scopes to catch search_path leaks.
    for (int index = 0; index < 5; index++) {
      owner.call(get("/api/disciplines"), 200);
      assertEquals(2, owner.last.size());
      second.call(get("/api/disciplines"), 200);
      assertEquals(0, second.last.size());
    }

    // Additive syllabus operations and the Word preview stay in their account.
    var groups = List.of(
      Map.of(
        "discipline",
        "Banco de Dados",
        "topics",
        List.of("SQL", "Transações")
      )
    );
    owner.call(
      post("/api/edital/append").content(json(Map.of("groups", groups))),
      200
    );
    assertEquals(1, owner.last.path("addedDisciplines").asInt());
    assertEquals(2, owner.last.path("addedTopics").asInt());
    owner.call(
      post("/api/edital/append").content(json(Map.of("groups", groups))),
      200
    );
    assertEquals(0, owner.last.path("addedTopics").asInt());
    assertEquals(2, owner.last.path("skippedTopics").asInt());
    owner.call(
      post("/api/edital/append").content(
        json(
          Map.of(
            "groups",
            List.of(
              Map.of("discipline", "Não deve salvar", "topics", List.of("SQL")),
              Map.of("discipline", "", "topics", List.of("Inválido"))
            )
          )
        )
      ),
      400
    );
    owner.call(get("/api/disciplines"), 200);
    assertEquals(3, owner.last.size());
    second.call(get("/api/disciplines"), 200);
    assertEquals(0, second.last.size());
    second.call(
      post("/api/edital/append").content(json(Map.of("groups", groups))),
      200
    );
    assertEquals(2, second.last.path("addedTopics").asInt());

    var templateResponse = mvc
      .perform(get("/api/edital/template").cookie(owner.cookie))
      .andReturn()
      .getResponse();
    assertEquals(200, templateResponse.getStatus());
    assertTrue(
      templateResponse
        .getHeader("Content-Disposition")
        .contains("modelo-edital-nimbo.docx")
    );
    var templateBytes = templateResponse.getContentAsByteArray();
    String wordId = UUID.randomUUID().toString();
    jdbc.update(
      "insert into public.stored_assets(id,original_name,media_type,size_bytes,created_at) values(?, 'edital.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', ?, now())",
      wordId,
      templateBytes.length
    );
    jdbc.update(
      "insert into public.asset_blobs(id,content) values(?,?)",
      wordId,
      templateBytes
    );
    second.call(
      post("/api/edital/preview").content(json(Map.of("assetId", wordId))),
      400
    );
    owner.call(
      post("/api/edital/preview").content(json(Map.of("assetId", wordId))),
      200
    );
    assertEquals(2, owner.last.path("groups").size());
    var parsedGroups = owner.last.path("groups");
    owner.call(
      post("/api/edital/import").content(
        json(Map.of("assetId", wordId, "groups", parsedGroups))
      ),
      200
    );
    assertEquals(1, owner.last.path("addedDisciplines").asInt());
    assertEquals(4, owner.last.path("addedTopics").asInt());
    assertEquals(1, owner.last.path("skippedTopics").asInt());
    second.call(get("/api/edital/imports"), 200);
    assertEquals(0, second.last.size());
    owner.call(get("/api/edital/imports"), 200);
    assertEquals(1, owner.last.size());

    var completeSyllabus = java.util.stream.IntStream.rangeClosed(1, 65)
      .mapToObj(number ->
        Map.of(
          "discipline",
          "Matéria importada " + number,
          "topics",
          java.util.stream.IntStream.rangeClosed(1, 12)
            .mapToObj(topic -> "Assunto " + topic)
            .toList()
        )
      )
      .toList();
    owner.call(
      post("/api/edital/import").content(
        json(Map.of("assetId", wordId, "groups", completeSyllabus))
      ),
      200
    );
    assertEquals(65, owner.last.path("addedDisciplines").asInt());
    assertEquals(780, owner.last.path("addedTopics").asInt());
    owner.call(get("/api/topics"), 200);
    assertEquals(787, owner.last.size());
    second.call(get("/api/topics"), 200);
    assertEquals(2, second.last.size());
    owner.call(
      post("/api/edital/import").content(
        json(Map.of("assetId", wordId, "groups", completeSyllabus))
      ),
      200
    );
    assertEquals(0, owner.last.path("addedDisciplines").asInt());
    assertEquals(0, owner.last.path("addedTopics").asInt());
    assertEquals(780, owner.last.path("skippedTopics").asInt());
  }

  @org.junit.jupiter.api.AfterAll
  static void stopDatabase() throws Exception {
    database.close();
  }

  String json(Object value) throws Exception {
    return mapper.writeValueAsString(value);
  }

  private void verifyMaterials(Client owner, long topicId) throws Exception {
    String text = "Resumo de ordenação\nSegunda linha com acentos.";
    owner.call(post("/api/materials").content(json(Map.of(
      "title", "Resumo", "type", "OTHER", "textContent", text, "topicId", topicId
    ))), 200);
    owner.call(get("/api/materials"), 200);
    assertEquals(text, owner.last.get(0).path("textContent").asText());

    long id = owner.last.get(0).path("id").asLong();
    String path = "/api/materials/" + id;
    owner.call(patch(path + "/status").content(json(Map.of(
      "notes", "Minha anotação", "mastery", "STRONG"
    ))), 200);
    String updated = "Ordenação estável\nExemplo: <b>merge sort</b>";
    String edit = json(Map.of("title", "Resumo atualizado", "textContent", updated));
    owner.call(put(path + "/text").content(edit), 200);
    owner.call(put(path + "/text").content(json(Map.of(
      "title", "Não salvar", "textContent", "  "
    ))), 400);
    owner.call(get("/api/materials"), 200);
    assertEquals(1, owner.last.size());
    var saved = owner.last.get(0);
    assertEquals(id, saved.path("id").asLong());
    assertEquals("Resumo atualizado", saved.path("title").asText());
    assertEquals(updated, saved.path("textContent").asText());
    assertEquals(topicId, saved.path("topic").path("id").asLong());
    assertEquals("Minha anotação", saved.path("notes").asText());
    assertEquals("STRONG", saved.path("mastery").asText());
    assertFalse(saved.path("readDone").asBoolean());

    byte[] html = "<button onclick='this.textContent=42'>Calcular</button>"
      .getBytes(java.nio.charset.StandardCharsets.UTF_8);
    var upload = mvc.perform(multipart("/api/uploads")
      .file(new org.springframework.mock.web.MockMultipartFile(
        "file", "Aula.HTM", "text/html", html))
      .cookie(owner.cookie).header("X-CSRF-TOKEN", owner.csrf))
      .andReturn().getResponse();
    assertEquals(200, upload.getStatus());
    JsonNode asset = mapper.readTree(upload.getContentAsByteArray());
    assertEquals("text/html", asset.path("type").asText());
    owner.call(post("/api/materials").content(json(Map.of(
      "title", "Aula", "assetId", asset.path("id").asText()
    ))), 200);
    assertEquals("OTHER", owner.last.path("type").asText());
    assertEquals(asset.path("id"), owner.last.path("assetId"));
    owner.call(put("/api/materials/" + owner.last.path("id").asLong() + "/text")
      .content(edit), 400);
    var content = mvc.perform(get(asset.path("contentUrl").asText()).cookie(owner.cookie))
      .andReturn().getResponse();
    assertEquals(200, content.getStatus());
    assertEquals("application/octet-stream", content.getContentType());
    assertTrue(content.getHeader("Content-Disposition").startsWith("attachment"));
    assertEquals("sandbox; default-src 'none'", content.getHeader("Content-Security-Policy"));
    assertArrayEquals(html, content.getContentAsByteArray());
  }

  private void verifyAdaptivePlan(Client client, long topicId) throws Exception {
    var limits = List.of(60, 30, 0, 45, 40, 60, 0);
    client.call(put("/api/plan/availability").content(json(Map.of("minutes", limits))), 200);
    client.call(put("/api/plan/availability").content(json(Map.of("minutes", List.of(-1)))), 400);
    client.call(get("/api/plan"), 200);
    assertEquals(mapper.valueToTree(limits), client.last.path("availableMinutes"));
    var block = Map.of("title", "Revisão", "category", "STUDY", "topicId", topicId,
      "durationMinutes", 25, "priority", 2, "scheduledDate", "2030-01-01");
    client.call(post("/api/agenda/suggestions").content(json(List.of(block, block))), 400);
    client.call(get("/api/agenda"), 200);
    assertTrue(client.last.isEmpty());
    client.call(post("/api/agenda/suggestions").content(json(List.of(block))), 200);
    long id = client.last.get(0).path("id").asLong();
    client.call(post("/api/agenda/suggestions").content(json(List.of(block))), 400);
    client.call(delete("/api/agenda/" + id), 200);
  }

  class Client {

    Cookie cookie;
    String csrf;
    String id;
    JsonNode last;

    void session() throws Exception {
      call(get("/api/auth/session"), 200);
      csrf = last.path("csrfToken").asText();
      if (last.path("user").has("id")) id = last
        .path("user")
        .path("id")
        .asText();
    }

    void register(String email, String setup) throws Exception {
      call(
        post("/api/auth/register").content(
          json(
            Map.of(
              "name",
              "Estudante",
              "email",
              email,
              "password",
              "Example-password-123",
              "setupKey",
              setup
            )
          )
        ),
        200
      );
      session();
    }

    void call(
      MockHttpServletRequestBuilder request,
      int expected
    ) throws Exception {
      if (cookie != null) request.cookie(cookie);
      if (csrf != null) request.header("X-CSRF-TOKEN", csrf);
      var response = mvc
        .perform(request.contentType(MediaType.APPLICATION_JSON))
        .andReturn()
        .getResponse();
      assertEquals(
        expected,
        response.getStatus(),
        response.getContentAsString()
      );
      Cookie replacement = response.getCookie("NIMBOSESSION");
      if (replacement != null && replacement.getMaxAge() != 0) cookie =
        replacement;
      String content = response.getContentAsString();
      last =
        content.startsWith("{") || content.startsWith("[")
          ? mapper.readTree(content)
          : mapper.nullNode();
    }
  }
}
