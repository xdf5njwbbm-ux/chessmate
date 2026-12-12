/** Linking words taught in the conversation lessons (same list as scripts/build-content.mjs). */
export const CONNECTORS: { ru: string; en: string }[] = [
  { ru: "тому що", en: "because" }, { ru: "тож", en: "so, that's why" }, { ru: "наприклад", en: "for example" },
  { ru: "до речі", en: "by the way" }, { ru: "насправді", en: "actually" }, { ru: "спочатку", en: "first" },
  { ru: "потім", en: "then" }, { ru: "після цього", en: "after that" }, { ru: "хоча", en: "although" },
  { ru: "якщо", en: "if" }, { ru: "крім того", en: "besides" }, { ru: "загалом", en: "all in all" },
  { ru: "чесно кажучи", en: "to be honest" }, { ru: "з одного боку", en: "on the one hand" }, { ru: "з іншого боку", en: "on the other hand" },
];

const norm = (t: string) => ` ${t.toLowerCase().replace(/́/g, "").replace(/['’ʼ]/g, "").replace(/ґ/g, "г").replace(/[^а-яєіїa-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim()} `;

/** The linking words that appear in a piece of Ukrainian text. */
export const connectorsIn = (text: string) => CONNECTORS.filter((c) => norm(text).includes(norm(c.ru)));
