import { accountLocalStorage as localStorage } from "./accountStorage.js";
export const companionRecoveryEvent = "nimbo:recover-companion";
export function recoverCompanion() {
  try {
    localStorage.removeItem("nimbo:position");
    localStorage.removeItem("nimbo:free");
    localStorage.setItem("nimbo:open", "false");
  } catch {
    // Recovery still works in memory when browser storage is disabled.
  }
  window.dispatchEvent(new Event(companionRecoveryEvent));
}
