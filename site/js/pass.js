/* The one share row of this site: a post on X, then the phone's share sheet or a copied link. Links come from share.js. */
import { shareLinks, nativeShare, copyLink } from "./share.js";

export const SITE = "https://makenomistakes.atharvashah.com/";
const sheet = typeof navigator.share === "function" && matchMedia("(pointer: coarse)").matches;

export function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast"; t.role = "status"; t.textContent = msg;
  document.body.append(t); setTimeout(() => t.remove(), 2200);
}

/* path is the public address of the thing shared. The share pages (/sounds, /prompt, /shift, /receipts) carry their own preview card and pass the part after # on. */
export function wirePass(row, { text, path = "", where }) {
  if (!row) return;
  const url = SITE + path;
  row.querySelector("[data-pass-x]").href = shareLinks({ text, url }).x;
  const more = row.querySelector("[data-pass-more]");
  if (!more) return;
  if (sheet) more.querySelector("span").textContent = "Share";
  more.onclick = async () => {
    window.mnmTrack?.(sheet ? "share" : "copy_link", { where });
    if (sheet && (await nativeShare({ title: "Make No Mistakes", text, url })) !== "unsupported") return;
    toast((await copyLink(url)) ? "Link copied." : url);
  };
}
