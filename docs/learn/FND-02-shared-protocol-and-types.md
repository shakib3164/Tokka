# `FND-02`: Shared Protocol, Types & Zod Schemas

## 1. What Was Built
Implemented the `@tokka/shared` contract layer (`constants`, `types`, `schemas`, `protocol`, and `index`) plus Vitest schema validation tests. Locked all 4 `shared/src/` contract files in `docs/IMPLEMENTATION_PLAN.md` so downstream client, server, and 2D stage chunks share identical types and runtime validators.

## 2. Key Concepts
- **Victim Redaction Type Contract:** `ProjectedRoundState` explicitly types `slapperId`, `slapTriggerReason`, and `slapperReactionMs` as nullable and `lockedOutAttackerIds` as `string[]` so the server can strip secret attacker identities before `REVEAL_AND_SWAP`.
- **Single-Source Zod Validation:** Every `ClientToServerEvents` payload derives its TypeScript type directly from Zod (`z.infer<...>`) so compile-time and runtime validation cannot drift apart.
- **Unambiguous Room Codes:** `ROOM_CODE_ALPHABET` omits `0/O/1/I`, and `roomCodeSchema` trims and uppercases user input before validating length and allowed characters.

## 3. Data Flow
```text
Client UI / Socket ──(typed by protocol.ts)──► Server Socket Handler
                                                      │
                                           schemas.ts (.safeParse)
                                                      │
                                                      ▼
                                            Engine / Redactor (types.ts)
```

## 4. File Tour
| File | Responsibility |
| :--- | :--- |
| `shared/src/constants.ts` | Player limits, round/jitter timings, 8 cartoon avatars, 4 bluff emotes |
| `shared/src/types.ts` | Phases, player/round/projected state, match summary & award types |
| `shared/src/schemas.ts` | Zod v4 runtime validators and inferred payload types |
| `shared/src/protocol.ts` | Typed `ClientToServerEvents`, `ServerToClientEvents`, and `RoomAckResponse` |
| `shared/src/index.ts` | Barrel re-exports for `@tokka/shared` |
| `shared/tests/schemas.test.ts` | Unit tests covering valid/malformed names, room codes, settings, guesses, emotes |

## 5. Try It Yourself
Run `npm run check` to execute `tsc`, `eslint`, `shared/tests/schemas.test.ts`, and `check:docs` protocol-coverage verification.
