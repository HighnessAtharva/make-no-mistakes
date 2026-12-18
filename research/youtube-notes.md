# YouTube Research Notes

Pulled 2026-12-18 with `agent-reach youtube search` (34 queries, 261 unique hits), `agent-reach youtube read` (176 candidates, upload dates checked) and timed captions from treg (`scrapecreators.x.v1-youtube-video-transcript`, about $0.002 each). yt-dlp subtitles hit HTTP 429 after 3 videos, so treg carried the transcripts.

Outputs: `data/videos.json` (40 videos, 25 channels, all uploaded 2026-12-09 to 2026-12-18) and `data/quotes.json` (40 verbatim xQc lines).

## How the Quotes Were Checked

1. Every quote was matched word for word against the caption track by script, so the `t` value is the caption start in seconds.
2. Auto-captions write "Chat" as "Chad". Two quotes use "Chat", which is what he says.
3. `[ __ ]` is YouTube's own bleep in the caption. Keep it or swap it for a symbol on the site.
4. Lines marked `>>` in captions can be TTS donations or other speakers. Those were left out unless the line was clearly xQc.
5. `dsKDi7XLJ6E` only returned an Arabic auto-translated track. Its English lines also appear in `cDvkGrQkSs4`, so quotes cite that video.
6. Model names on stream: "Claude Fable 5.2", "Opus", "Sonnet", "ChatGPT Astra 6.3", "Codex". The Astra voice assistant is called "Maple" on stream.

## How Often Each Phrase Comes Up

Counted across 15 English transcripts (about 33 hours of VOD plus clips). `sOTJA_XfWUA` and `cDvkGrQkSs4` are compilations, so some lines count twice.

| Phrase | Count | Where it peaks |
|---|---|---|
| cook, cooking, overcook | 174 | Day one VOD (48) |
| swarm, swarming | 169 | xQc's own compilation (39) |
| agent, agents | 99 | Spread across every stream |
| Astra | 84 | The Claude demotion stream (50) |
| Claude | 74 | Day one VOD (19) |
| tokens | 46 | UE5 stream (9) |
| slop, sloppy | 43 | Day one VOD (17) |
| overcook | 31 | Day one VOD (13) |
| water (pond, steam, supply jokes) | 26 | Day one VOD (11) |
| crash | 24 | Avengers call and demotion stream (6 each) |
| sonnet | 19 | The "remove sonnet from my vocabulary" bit |
| fired | 18 | Demotion stream and UE5 layoff (5 each) |
| sub agents | 15 | UE5 stream (7) |
| fast mode | 14 | Day one VOD (5) |
| Git | 13 | "Do the Git thing" |
| zerg | 11 | UE5 stream (8), where he coins it |
| Mozart, orchestra | 10 | Compilation (6) |
| make no mistakes | 9 | Day one VOD (6) |
| I'll check that (Astra voice) | 8 | The voice assistant fight |
| pond | 7 | "Draining the local pond" |
| words, dictionary | 7 | Poteto's "learn more words" advice |
| sweatshop | 3 | Only in his horror game pitch, where AI is secretly kidnapped CS students |

"Repopulate the sweatshop" appears in the Biskey Games description as an xQc quote. It is not in any transcript pulled here, so it is not in `quotes.json`.

## Day by Day

Dates are YouTube upload dates. Each upload usually trails the stream by about a day. The VOD Remembers dates the streams 6 to 12 December. Grim, on 17 December, says he did not know how to code "eight days ago".

| Date | What happened | Source |
|---|---|---|
| 2026-12-09 | First Roblox stream with Claude Code. Asks for a Rob Run style extraction shooter, "this is how I become a billionaire", sets a $10,000 monthly usage limit, asks for Walter White's house. Clippers say $500 spent by end of night, not confirmed | `MtjJWpuJW4M`, `uaCyO5FRyyo` |
| 2026-12-10 | Part 2 and 3. Fast mode on, "Vic, I drained your account and also drained the local pond". A plants game, a house at the wrong scale, "You're fired". A Claude tab titled "How to escape my owner" shows up | `0uW7fX9J38Y`, `1ZkOhe8zYQw`, `KE5rMR-Gsdk` |
| 2026-12-11 | 53 agents running. PC crashes, "PAUSE IT" screaming. Chat tells him to open multiple Studio instances. "I'm the spellcaster and you're the book" | `hchAxhGURCY`, `sfAN5zGrC2w`, `BReOaL7Fdh8` |
| 2026-12-11 | GPT-6.3 Astra releases, per Gorka Games | `uf8sZEyiwi0` |
| 2026-12-12 | Second crash in one day: "my computer let out an actual scream". Wants a local data center. Claude demoted, Astra promoted, the Avengers "assembled". Fights the Astra voice assistant over "I'll check that" and notification sounds | `6PB11HC_pzA`, `dsKDi7XLJ6E`, `sOTJA_XfWUA` |
| 2026-12-13 | Fan animations of him yelling at AI workers go viral. He reacts. ohnePixel does the math on his bill on stream | `Z9L5lhWcxSc`, `w2r8GGb1J7U`, `6JAp15Mr-nw` |
| 2026-12-14 | Moves to Unreal Engine 5. Coins "zerg it" as swarm times 10. Lays off "GOTY Studios": "46 employees have now lost their jobs". Group call with Lauren Tan (poteto, works on Grokbot) and Thariq (OpenAI). Poteto: learn the words game developers use. Builds 9 UE5 games in one 8-hour stream, including broom motion capture | `sK_0avt6bOQ`, `C3nuKQN_JUE`, `9Ua34HrWjXc`, `3IQHJRR7Fhw` |
| 2026-12-15 | Tech YouTube picks it up: Matthew Berman, Luke Skyward. Asmongold makes his own AI game. xQc posts his own best-of compilation | `I_DQY3v5Hfo`, `7_qAsnNL1ig`, `zWbahUuzMvU`, `cDvkGrQkSs4` |
| 2026-12-16 | Overnight agents remake his drive game in a snow world. Ping pong game. Shows his remaining ChatGPT credits. Severance horror game and AI anime | `xn62VNS-IsM`, `prGHDm-A63I`, `U2OC2o0ecRI`, `de6EZdLnBkU` |
| 2026-12-17 | ThePrimeagen reacts. Prepares games for a Steam release. Dr Disrespect starts vibe coding too | `qpUW5fdBcLQ`, `3e-X-m9Hqm0`, `IxGn4EVIKSw` |
| 2026-12-18 | Horror game upload. Biskey Games compares xQc's game with Asmongold's | `2VO8gYKCPCs`, `vLeP5K1ZzKc` |

## Facts From Descriptions

These come from video descriptions and are the creators' claims. Check against X before the site prints them as fact.

- Grim: the stream overlay hit $8,128 of extra spend on a $10,000 limit, and xQc posted "I CANT STOP". A Grok engineer called him a "generational prompter". OpenAI's Codex lead loaded his tokens. He was offered a testing program live. Hasan, scasm and Gizmodo call it slop. Asmongold calls him the future. Grim found no sponsor deal.
- Luke Skyward: about 50,000 live viewers. Engineers from xAI (Lauren Tan, @poteto) and OpenAI (Thariq, @trq212, and Codex head Tibo, @thsottiaux) joined or watched.
- Matthew Berman: Tibo warned about 128 subagents. xQc built a translator for his own prompts and rolled on his floor to show the AI a move.
- Dylan Parker: the "rival" agent the main agent hunted was one of xQc's own subagents. One lane saved an old copy over everyone's work and the car vanished. Later he said "I still don't know what git is, but git worked."
- Biskey Games: Asmongold typed one prompt into Codex and played a cockroach game about 14 minutes later, for about $5. xQc announced $100,000 in credits, which matches his "loading this up with $100,000" line.
- xQc Clips: "already 5k spent and 2 5090s" in the 53-agent clip description.
- Lauren Tan has a skill pack she calls P-stack, per Thariq on the call.

## Candidates Left Out

- `M7znDYBC70o` (The Coding Gopher) has the same title as Luke Skyward's video. Kept one.
- `vJJS7v3z7kU` (Lucas Georg, "SWARMLASH" parody) is a good fit for a fan-art section, but was cut to keep 40.
- `7_kbBlaCQ9k` (Matt Palmer with Lauren Tan) and `iHjiMAGdD9Y` (Gumirov Brothers on Lauren Tan) cover poteto, but neither names xQc in its description.
- Older xQc AI uploads before December (for example `rXkrP7kvW58`, `lJnBYfWr9BE`) predate the saga.
