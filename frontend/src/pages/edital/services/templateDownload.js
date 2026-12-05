import { privateFetch } from "../../../shared/services/sessionTransport.js";

export async function downloadEditalTemplate() {
  const response = await privateFetch("/api/edital/template");
  if (!response.ok)
    throw new Error("Não foi possível baixar o modelo. Tente novamente.");
  const url = URL.createObjectURL(await response.blob());
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "modelo-edital-nimbo.docx";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
