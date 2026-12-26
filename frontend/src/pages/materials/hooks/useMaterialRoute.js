import { useSyncExternalStore } from "react";

const library = "#/materiais";
const change = "nimbo:material-route";

function subscribe(notify) {
  window.addEventListener("popstate", notify);
  window.addEventListener("hashchange", notify);
  window.addEventListener(change, notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener("hashchange", notify);
    window.removeEventListener(change, notify);
  };
}

// The library and its reader share the same mounted screen and filters.
export function useMaterialRoute() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  const match = /^#\/materiais(?:\/([1-9]\d*))?$/.exec(hash);
  return { inLibrary: !!match, materialId: match?.[1] || null };
}

export function openMaterial(id) {
  history.replaceState(history.state, "", library);
  history.pushState({ fromLibrary: true }, "", library + "/" + id);
  window.dispatchEvent(new Event(change));
}

export function returnToLibrary() {
  if (history.state?.fromLibrary) {
    history.back();
  } else {
    history.replaceState(null, "", library);
    window.dispatchEvent(new Event(change));
  }
}

export function leaveMaterialRoute() {
  history.replaceState(null, "", location.pathname + location.search);
  window.dispatchEvent(new Event(change));
}
