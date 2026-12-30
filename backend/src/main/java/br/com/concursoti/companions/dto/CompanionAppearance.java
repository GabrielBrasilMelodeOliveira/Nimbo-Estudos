package br.com.concursoti.companions.dto;

import br.com.concursoti.companions.entities.PetCompanion;
import br.com.concursoti.companions.types.CompanionAccessories;
import java.util.Locale;
import java.util.Set;

public record CompanionAppearance(
  String path,
  String featherColor,
  String scarfColor,
  String eyeColor,
  String headAccessory,
  String bodyAccessory,
  String weaponAccessory,
  String offhandAccessory
) {
  public CompanionAppearance(
    String path,
    String featherColor,
    String scarfColor,
    String eyeColor,
    String headAccessory,
    String bodyAccessory
  ) {
    this(
      path,
      featherColor,
      scarfColor,
      eyeColor,
      headAccessory,
      bodyAccessory,
      "AUTO",
      "AUTO"
    );
  }

  public static CompanionAppearance from(PetCompanion companion) {
    return forVisual(companion, currentVisual(companion));
  }

  private static String currentVisual(PetCompanion companion) {
    return companion.visualSpecies == null
      ? companion.species
      : companion.visualSpecies;
  }

  private static boolean isHusky(String species) {
    return species != null && species.startsWith("husky-");
  }

  public static CompanionAppearance forVisual(
    PetCompanion companion,
    String species
  ) {
    boolean husky = isHusky(species);
    String coat = husky ? companion.furColor : companion.featherColor;
    String scarf = husky ? companion.huskyScarfColor : companion.scarfColor;
    String eyes = husky ? companion.huskyEyeColor : companion.eyeColor;
    return new CompanionAppearance(
      companion.heroPath == null ? "WARRIOR" : companion.heroPath,
      coat == null ? defaultCoatColor(species) : coat,
      scarf != null ? scarf : husky ? "#188096" : "#17475F",
      eyes != null ? eyes : husky ? "#38B5EE" : "#244B62",
      companion.headAccessory == null ? "AUTO" : companion.headAccessory,
      companion.bodyAccessory == null ? "SATCHEL" : companion.bodyAccessory,
      companion.weaponAccessory == null ? "AUTO" : companion.weaponAccessory,
      companion.offhandAccessory == null ? "AUTO" : companion.offhandAccessory
    );
  }

  private static String defaultCoatColor(String species) {
    return switch (species == null ? "nori" : species) {
      case "husky-nori" -> "#52789F";
      case "husky-luma" -> "#8B82B5";
      case "husky-favo" -> "#C89858";
      case "husky-brisa" -> "#5BACC5";
      case "husky-mimo" -> "#CD8187";
      case "husky-foli" -> "#679D92";
      case "husky-fira" -> "#B56240";
      case "husky-tuca" -> "#7F6055";
      case "husky-duna" -> "#BAC8D4";
      case "husky-noa" -> "#344054";
      case "husky-iris" -> "#708BCC";
      case "luma" -> "#AB8DD8";
      case "favo" -> "#D8AF60";
      case "brisa" -> "#86C9E7";
      case "mimo" -> "#DC8AA5";
      case "foli" -> "#87B484";
      case "fira" -> "#D8916D";
      case "tuca" -> "#64C8BE";
      case "duna" -> "#C5AE83";
      case "noa" -> "#7C91C2";
      case "iris" -> "#B89FDF";
      default -> "#55BDD5";
    };
  }

  public CompanionAppearance validated() {
    if (
      !Set.of("WARRIOR", "MAGE", "RANGER").contains(path == null ? "" : path)
    ) throw new IllegalArgumentException(
      "Escolha Guerreiro, Mago ou Patrulheiro."
    );
    if (
      !CompanionAccessories.HEAD.contains(
        headAccessory == null ? "" : headAccessory
      )
    ) throw new IllegalArgumentException("Acessório de cabeça inválido.");
    if (
      !CompanionAccessories.BODY.contains(
        bodyAccessory == null ? "" : bodyAccessory
      )
    ) throw new IllegalArgumentException("Acessório do corpo inválido.");
    String weapon = weaponAccessory == null ? "AUTO" : weaponAccessory;
    String offhand = offhandAccessory == null ? "AUTO" : offhandAccessory;
    if (
      !CompanionAccessories.WEAPON.contains(weapon)
    ) throw new IllegalArgumentException("Arma inválida.");
    if (
      !CompanionAccessories.OFFHAND.contains(offhand)
    ) throw new IllegalArgumentException("Escudo inválido.");
    return new CompanionAppearance(
      path,
      color(featherColor),
      color(scarfColor),
      color(eyeColor),
      headAccessory,
      bodyAccessory,
      weapon,
      offhand
    );
  }

  private static String color(String value) {
    if (
      value == null || !value.matches("#[0-9a-fA-F]{6}")
    ) throw new IllegalArgumentException(
      "Use uma cor hexadecimal com seis dígitos, como #55BDD5."
    );
    return value.toUpperCase(Locale.ROOT);
  }

  public void applyTo(PetCompanion companion) {
    companion.heroPath = path;
    if (isHusky(currentVisual(companion))) {
      companion.furColor = featherColor;
      companion.huskyScarfColor = scarfColor;
      companion.huskyEyeColor = eyeColor;
    } else {
      companion.featherColor = featherColor;
      companion.scarfColor = scarfColor;
      companion.eyeColor = eyeColor;
    }
    companion.headAccessory = headAccessory;
    companion.bodyAccessory = bodyAccessory;
    companion.weaponAccessory = weaponAccessory;
    companion.offhandAccessory = offhandAccessory;
  }
}
