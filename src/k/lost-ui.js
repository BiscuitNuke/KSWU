// The page for an address that doesn't exist. It says the address back, as text, and never more than 60 characters of it.
import { $ } from "./ui.js";
let typed = location.pathname; try { typed = decodeURI(typed); } catch { /* a broken address stays as it was typed */ }
$("#typed").textContent = typed.length > 60 ? typed.slice(0, 59) + "…" : typed;
