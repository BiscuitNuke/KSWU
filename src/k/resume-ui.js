// The resume does one thing without being asked twice: it prints. The stylesheet has the paper version.
import { $ } from "./ui.js";

const button = $("#print");
button.hidden = false;
button.addEventListener("click", () => print());
