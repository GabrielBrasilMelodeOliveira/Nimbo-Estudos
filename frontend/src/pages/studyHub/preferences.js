import { accountLocalStorage } from "../../shared/utils/accountStorage.js";
export function recall(key) {
  try {
    return accountLocalStorage.getItem("hub:" + key);
  } catch {
    return null;
  }
}
export function remember(key, id) {
  try {
    accountLocalStorage.setItem("hub:" + key, String(id));
  } catch {
    /* Preferences are optional. */
  }
}
