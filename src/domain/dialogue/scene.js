import { i18n } from "../../infrastructure/i18n/LocalizationService.js";
import book from "./story.json" with { type: "json" };

// Headings and display order belong to the editor. Only scene IDs are stable.
const scenes = new Map();
for (const chapter of Object.values(book)) {
  for (const [id, lines] of Object.entries(chapter)) {
    if (scenes.has(id)) throw new Error("Duplicate dialogue: " + id);
    scenes.set(id, lines);
  }
}

export function readDialogue(id, vars = {}, choose) {
  const lines = scenes.get(id);
  if (!lines?.length) throw new Error("Missing dialogue: " + id);
  const format = value => {
    if (typeof value === "string") return value.replace(/\{(\w+)\}/g, (_, key) => {
      if (key === "player") return vars.player || "Bạn";
      if (vars[key] == null) throw new Error(id + " needs " + key);
      return vars[key];
    });
    if (Array.isArray(value)) return value.map(format);
    if (!value || typeof value !== "object") return value;
    const item = {};
    for (const [key, field] of Object.entries(value)) item[key] = format(field);
    if (Object.hasOwn(item, "action")) {
      if (!choose) throw new Error(id + " needs a choice handler");
      item.onSelect = () => choose(item.action);
    }
    return item;
  };
  return format(lines);
}

export function subtitle(id) {
  const [line] = scenes.get(id);
  return i18n.pick(line.text, line.enText);
}
