import { defineConfig } from "oxfmt";
import ultracite from "ultracite/oxfmt";

export default defineConfig({
  ...ultracite,
  // Keep Ultracite's ignores and leave hand-written learning notes as authored.
  ignorePatterns: [...(ultracite.ignorePatterns ?? []), "notes/"],
});
