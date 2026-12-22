// What /kit/ does without the 3D: one number from the feed, with its age, so that the feeds test has something to read.
import { $ } from "./ui.js";
import { follow, late } from "./feed.js";
follow("/attacks.json", 60000, d => {
  $("#live").textContent = !d ? "No feed right now." : d.attacks_24h ? `${d.attacks_24h.toLocaleString("en-US")} attacks in the last 24 hours.` : "Nothing in the last 24 hours.";
  $("#age").textContent = d ? late(d.generated) : "";
});
