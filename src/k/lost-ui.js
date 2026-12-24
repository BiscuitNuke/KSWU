// The page for an address that doesn't exist. It says the address back, as text, and never more than 60 characters of it.
import { $ } from "./ui.js";
let typed = location.pathname; try { const plain = decodeURI(typed); if (!/[\p{C}\p{Zl}\p{Zp}]/u.test(plain)) typed = plain; } catch { /* a broken address stays as it was typed */ }   // a hidden character could start a new line, or turn the text around
const letters = [...typed];   // by letter, so that the cut never goes through the middle of one
$("#typed").textContent = letters.length > 60 ? letters.slice(0, 59).join("") + "…" : typed;
