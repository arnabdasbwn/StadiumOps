import test from "node:test";
import assert from "node:assert/strict";
import { translations } from "../../src/lib/i18n/translations.ts";

test("Translation dictionary has all languages", () => {
  const expectedLanguages = ["en", "es", "fr", "ar", "hi", "pt"];
  const loadedLanguages = Object.keys(translations);
  
  expectedLanguages.forEach((lang) => {
    assert.ok(loadedLanguages.includes(lang), `Missing language configuration: ${lang}`);
  });
});

test("Translation keys are complete across all languages", () => {
  const enKeys = Object.keys(translations.en);
  const targetLanguages = ["es", "fr", "ar", "hi", "pt"] as const;

  targetLanguages.forEach((lang) => {
    const langKeys = Object.keys(translations[lang]);
    enKeys.forEach((key) => {
      assert.ok(
        langKeys.includes(key),
        `Language '${lang}' is missing translation key: '${key}'`
      );
      assert.ok(
        translations[lang][key].length > 0,
        `Language '${lang}' has empty translation for key: '${key}'`
      );
    });
  });
});

test("Translating specific keys matches expectations", () => {
  assert.equal(translations.es.resetDemo, "Reiniciar Demo");
  assert.equal(translations.fr.reportIncident, "Signaler un Incident");
  assert.equal(translations.ar.navVolunteer, "المتطوعين");
});
