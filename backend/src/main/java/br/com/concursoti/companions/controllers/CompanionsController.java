package br.com.concursoti.companions.controllers;

import br.com.concursoti.companions.dto.CompanionAppearance;
import br.com.concursoti.companions.services.CompanionsService;
import br.com.concursoti.companions.services.CompanionsService.*;
import java.util.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class CompanionsController {

  private final CompanionsService service;

  public CompanionsController(CompanionsService service) {
    this.service = service;
  }

  @PostMapping("/pet/{id}/revive")
  public Map<String, Object> revive(@PathVariable Long id) {
    return service.revivePet(id);
  }

  @PostMapping("/pet/{id}/restart")
  public Map<String, Object> restart(@PathVariable Long id) {
    return service.restartPet(id);
  }

  @PostMapping("/pet/interact")
  public Map<String, Object> interactPet(@RequestBody PetInteraction request) {
    return service.interactPet(request);
  }

  @PostMapping("/pet/{id}/presence")
  public Map<String, Object> presence(
    @PathVariable Long id,
    @RequestBody PresenceInput input
  ) {
    return service.presence(id, input);
  }

  @PutMapping("/pet/{id}/visual")
  public Map<String, Object> changeVisual(
    @PathVariable Long id,
    @RequestBody PetSelection selection
  ) {
    return service.changeVisual(id, selection);
  }

  @PutMapping("/pet/{id}/appearance")
  public Map<String, Object> customizePet(
    @PathVariable Long id,
    @RequestBody CompanionAppearance appearance
  ) {
    return service.customizePet(id, appearance);
  }

  @GetMapping("/pet")
  public Map<String, Object> getPet() {
    return service.getPet();
  }

  @PostMapping("/pet")
  public Map<String, Object> choosePet(@RequestBody PetSelection selection) {
    return service.choosePet(selection);
  }

  @PutMapping("/pet/active/{id}")
  public Map<String, Object> activatePet(@PathVariable Long id) {
    return service.activatePet(id);
  }
}
