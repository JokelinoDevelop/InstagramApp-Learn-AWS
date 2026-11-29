/** Produces unique identifiers. Injected so tests can use predictable IDs. */
export interface IdGenerator {
  generate: () => string;
}
