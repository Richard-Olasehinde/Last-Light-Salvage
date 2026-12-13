import "./client/styles.css";
import { Game } from "./client/game";
import { validateContent } from "./content/validate";

const errors = validateContent();
if (errors.length) throw new Error(errors.join("; "));
new Game(document.querySelector("#app")!);
