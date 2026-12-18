# Saga Notes: xQc Rage Prompting, Dec 8 to 18, 2026

Research pass run on 2026-12-18. Every claim carries a link. Items marked CONTESTED have one source, conflicting sources, or a fan source only.

## The Poteto Answer

Nobody quit. I found no report that Lauren Tan (@poteto) quit, left xAI or SpaceX Super Intelligence, stepped back from xQc, or logged off. Three searches for a quit, a departure or a falling-out returned nothing.

Three real events could sit behind "Potato quit":

1. **Joma Tech roasted her game.** On Dec 15 at 19:17 ET, Joma Tech posted "Now that we've seen how bad the games made by @xQc and @poteto are" and asked game designers what makes a game fun. Lauren replied she had spent only about 2 hours on hers, that good games take time, care and polish, and "let us cook". [Joma post](https://x.com/jomatech/status/2132993375737684270), [Lauren reply](https://x.com/poteto/status/2133022245236978067).
2. **She gave up her own game idea, xQc style.** A YouTube Short titled "xQc style means I don't care about this game anymore" showed Lauren giving up on a potato bowling idea on her own stream and handing the game to her AI agents. The uploader closed their YouTube account, so the video is gone. Only the search snippet survives. CONTESTED. [Short, now removed](https://www.youtube.com/shorts/0GF4mQCa2Yo).
3. **She started swarming like him.** On her own Dec 14 stream she ended up swarming the way xQc does. Decrypt framed it as xAI's Grok Bot lead trying to copy his technique. [Alex clip](https://x.com/alexmichael/status/2132704342222209450), [Decrypt](https://decrypt.co/385215/xqc-rage-coding-ai-prompt-engineering-officially-dead).

So the honest framing for the "why Potato is wrong" page: the Grok Bot lead built a game, got roasted alongside him, defended it as a 2-hour draft, and abandoned one idea "xQc style". She never quit her job or the collab. Do not write that she quit.

## Who Poteto Is

- Lauren Tan, X handle @poteto. Her X bio reads "Grok @Bot Super Overlord at @SpaceXSI", per [FourWeekMBA](https://fourweekmba.com/ai-openai-grok-bot-engineers-went-live-with-xqc-post-hit-1-8m/).
- Gizmodo calls her a principal engineer on Grok Bot. Decrypt calls her the Grok Bot lead. TechFlow says she worked at Meta and Cursor before. The titles differ by outlet. CONTESTED on the exact title.
- Chinese-language coverage calls her "Potato Sister" (土豆姐), which is likely where "Potato" comes from.

## What Poteto Said

- **"generational prompter"**, Dec 11, 02:57 ET, on the Transformers car-pitch clip. Know Your Meme counts 11.4 million views and 83,600 likes in under four days. [Post](https://x.com/poteto/status/2131297203998036158).
- **Tips in his own voice**, Dec 12: spawn 10,000 bots to break the map, megacook five versions in parallel and keep the best, turn each bug into a repeatable test. [Post](https://x.com/poteto/status/2131783551976636550), [Stream Centric](https://streamcentric.co/news/how-xqc-went-viral-bossing-around-ai-agents-while-building-a-roblox-game).
- **On the Dec 13 call**: ask what the fun part is and build it first, use reference images, add a debug menu, save every correction as a skill, keep a game bible, and do not swarm everything because some work cannot run in parallel. [Neon Gamewall](https://neongamewall.com/news/xqc-vibe-coding-clips-memes), [84-minute ASR transcript notes](https://github.com/sjkncs/xqc-poteto-ai-archive).
- **"Learn more words. Read a dictionary."** This line comes from fan recaps, not a verified transcript. The ASR transcript of the call has a speaker saying "tell me the words I need to use", but it has no speaker labels. CONTESTED on exact wording. [Neon Gamewall](https://neongamewall.com/news/xqc-vibe-coding-clips-memes), [xqc.academy fan page](https://xqc.academy/prompt-godhood/words/read-a-dictionary). Her example was "global illumination" for lighting, per [MindStudio](https://www.mindstudio.ai/blog/xqc-ai-vibe-coding-streamer).
- **"You want to know the words, but then you also don't want to overcook on it."** She also said he has a beginner's mind. [Revizual clip](https://x.com/RevizualTV/status/2132688908286918772).
- **"Embrace the slop"**, Dec 15: make rough throwaway prototypes first and polish the fun one. [Post](https://x.com/poteto/status/2132991639727849748).

## The Dictionary Prompt

Lauren's "learn more words" advice led to two things.

1. **The translator, Dec 13.** He had the AI build a tool that rewrites his casual speech in game-dev terms. "It's laggy" becomes frame-rate drops, and "can still jump after the ledge" becomes coyote time. [Wirelyss clip](https://x.com/wirelyss/status/2132268710236766616), [open-source copy](https://github.com/VedSoni-dev/XQCtranslator).
2. **The terminology wall, Dec 15 or 16.** With the Pong Master agents open in ChatGPT, he read one huge prompt of Unreal Engine terms and ended with "All of that super swarmed, multiple agents. Fuck it! Send it!" The same prompt told the main chat to act as headquarters across teams for gameplay, athletes, HUD, effects and ElevenLabs. A Bilibili uploader titled the clip "xQc gives his AI agents the strongest prompt in history". CONTESTED on the date, because the only dated source is the archive note from Dec 16. [Archive repo](https://github.com/sjkncs/xqc-poteto-ai-archive).

ASR of the spoken prompt (77 seconds, faster-whisper base.en, from the archive):

```
Swarm all of it. And use Screen Space Reflections, Shadow Maps, Virtual Shadow Maps,
Voxel GI Global Illumination, Baked GI, Color Grading, Chromatic Aberration,
Skeletal Animation Control Rig Full Body IK, with blend spaces, state machines,
Motion Warping, Strand Hair, with some Particle System, GPU Particles, Soft Particles,
Fracture Soft Body, with Haptics, Rumble, Hit Stop, Screen Shake, Coyote Time,
Anticipation, Spatial Audio, Occlusion Obstruction, Reverb Zones, Convolution Reverb,
World Partition System, Composition, Frame Budget, GPU Profiling, Bindless Rendering,
Memory Streaming. All of that super swarmed, multiple agents. Fuck it! Send it!
```

A fan, Ziwen, had posted a near-identical vocabulary list for Astra on Dec 13, before xQc's version. [Ziwen post](https://x.com/ziwenxu_/status/2132028116604178724).

## Numbers and How Sure Each One Is

| Claim | Status | Source |
|---|---|---|
| Peak 81,540 Twitch viewers on Dec 13 | Solid, from Who to Follow Live via two outlets | [CryptoSlate](https://cryptoslate.com/openais-codex-chief-shows-xqc-how-to-put-up-to-128-ai-agents-to-work-on-his-game/), [Net Influencer](https://www.netinfluencer.com/xqc-vibe-coding-live-show-ai-companies-join-stream/) |
| Twitch average up 63 percent, Kick up 66 percent, Dec 8 to 11 | Solid, Streams Charts | [Stream Centric](https://streamcentric.co/news/how-xqc-went-viral-bossing-around-ai-agents-while-building-a-roblox-game) |
| 23 subagents on one sedan, 53 at once | Reported by Decrypt as "reported" | [Decrypt](https://decrypt.co/385215/xqc-rage-coding-ai-prompt-engineering-officially-dead) |
| 128 agents | CONTESTED. Tibo's setting is a maximum. Nobody showed 128 running | [StudyTech](https://studytech.ai/news/xqc-vibe-coding-roblox-claude-codex) |
| $8,215.37 extra spend on the Claude meter | CONTESTED. Stream Centric read it on screen. Teachsy says the $8,200 figure is a fan reading. A fan site says the verified reading is $470.96 of $10,000. X posts say $8,340 | [Stream Centric](https://streamcentric.co/news/how-xqc-went-viral-bossing-around-ai-agents-while-building-a-roblox-game), [Teachsy](https://teachsy.io/insights/xqc-vibe-coding/), [fan timeline](https://vibecodelikexqc.com/timeline) |
| $1,000 top-up, $100,000 plan | Verbal, on stream. No receipt shown | [Decrypt](https://decrypt.co/385215/xqc-rage-coding-ai-prompt-engineering-officially-dead) |
| Unlimited tokens from OpenAI | CONTESTED. xQc said Tibo "juiced the tokens up". "Unlimited" is the framing of streamer news accounts | [Neon Gamewall](https://neongamewall.com/news/xqc-vibe-coding-clips-memes) |
| 11 million ElevenLabs credits | Claimed by an ElevenLabs employee | [Net Influencer](https://www.netinfluencer.com/xqc-vibe-coding-live-show-ai-companies-join-stream/) |
| "generational prompter" views | 10.9M (StudyTech, Dec 14), 11.4M (KYM), 11.7M (Neon Gamewall, Dec 15), 12M+ (Net Influencer, Dec 16) | various |
| Snowboard game deleted Dec 13 | Gizmodo says Sunday, which is Dec 13. Teachsy says Dec 13 to 14. Archynewsy headline says Dec 14 | [Gizmodo](https://gizmodo.com/streamer-xqc-is-rage-prompting-a-video-game-with-openais-help-he-should-probably-relax-2000852426) |
| Mlllm says engineers from Anthropic joined | CONTESTED. Thariq joined OpenAI on Nov 25 and was ex-Anthropic when on stream. No current Anthropic staffer joined | [Thariq post](https://x.com/trq212/status/2125675533761671405) |

## Model and Tool Names

- Claude Code, with Fable 5.2 and Opus 5.5 agents, on the "ULTRA" plan, Dec 8 to 11. [drahirt](https://x.com/drahirt/status/2131328528247373833).
- OpenAI Codex with GPT-6.3 Astra, from the night of Dec 11. People call it "Astra 6.3" too.
- ChatGPT voice mode as the interface. He named the voice assistant "Maple". [Stream Centric](https://streamcentric.co/news/how-xqc-went-viral-bossing-around-ai-agents-while-building-a-roblox-game).
- Roblox Studio, then Unreal Engine 5. ElevenLabs MCP for voice, sound and music. A foot pedal, per recaps.
- No Grok use on stream was reported. Grok only enters through Lauren Tan.

## Eight Games He Built in Eight Days

| Game | Tools | Date | Status |
|---|---|---|---|
| Rot Run, Roblox extraction shooter on islands | Claude Code | Dec 8 | No public link |
| Plants vs. Zombies-style mode (GardenTest) | Claude | Dec 9 | No |
| Transformers-style robot game (Titans) | Claude, then Astra | Dec 10 to 11 | No |
| Knight game with dodge roll | Codex, Astra | Dec 13 | No |
| Steal-the-moon game, Codex's idea | Codex, Astra | Dec 13 | 24-minute fan cut only |
| The Last Drive, pack a trunk in 60 s | UE5, Astra | Dec 13 | Free release planned per a clip account |
| Snowboarding game | UE5 | Dec 13 | Deleted, "basically a virus" |
| Pong Master, ping pong | UE5, Astra, mocap suit | Dec 15 | No |

Source for the table: [Neon Gamewall](https://neongamewall.com/news/xqc-vibe-coding-clips-memes), [Dexerto](https://www.dexerto.com/twitch/xqc-is-building-a-roblox-game-with-claude-and-his-ai-workers-already-took-a-break-to-play-it-3436077/), [TalkEsport](https://www.talkesport.com/streaming/xqc-mocap-suit-vibe-coding-ping-pong-game/).

## Quotable Lines With Sources

- "Make no mistakes." Dec 8. [drahirt](https://x.com/drahirt/status/2130495484896969158)
- "Stop thinking and start doing, man." [Decrypt](https://decrypt.co/385215/xqc-rage-coding-ai-prompt-engineering-officially-dead)
- "Tell the other agents when I say swarm I mean open up a bunch of sub agents and start macrotasking." [Decrypt](https://decrypt.co/385215/xqc-rage-coding-ai-prompt-engineering-officially-dead)
- "Everybody back to work before I get really mad." [Gizmodo](https://gizmodo.com/streamer-xqc-is-rage-prompting-a-video-game-with-openais-help-he-should-probably-relax-2000852426)
- "EVERY 'SWARM' FEELS LIKE IM SENDING PEOPLE TO WAR. WHY DOES IT FEEL SO GOOD?" [xQc](https://x.com/xQc/status/2131339558121877607)
- "My job is to write slop prompt. Do your job. I'll do my job." [Decrypt](https://decrypt.co/385215/xqc-rage-coding-ai-prompt-engineering-officially-dead)
- "Whatever the fuck git is. Do the git thing." [CryptoSlate](https://cryptoslate.com/openais-codex-chief-shows-xqc-how-to-put-up-to-128-ai-agents-to-work-on-his-game/)
- "Astra has now been promoted and hired into the main squad. The Avengers are now assembled." [Decrypt](https://decrypt.co/385215/xqc-rage-coding-ai-prompt-engineering-officially-dead)
- "This is way above my paygrade." "Don't talk to me, talk to him." [drahirt](https://x.com/drahirt/status/2131628868721369456)
- "Zebra mutant centaur doublehorned flying bat evolution." [Decrypt](https://decrypt.co/385215/xqc-rage-coding-ai-prompt-engineering-officially-dead)
- "When I say ZERGING, you 10x the efforts, so that you know that I mean business on token smashing." [drahirt](https://x.com/drahirt/status/2132225614715502898)
- "I'm not Kai Cenat, I can't have the real Avengers going, but we can have the Avengers of AI." [drahirt](https://x.com/drahirt/status/2132262611043663990)
- "Swarm, hallucinate and have some fun for once, man." [vishal](https://x.com/vishalvinjapuri/status/2132353921914221019)
- "HOLY GAME OF THE YEAR." [drahirt](https://x.com/drahirt/status/2132340527697981519)
- "Fire everybody and close the chat." "It's basically a virus." [Gizmodo](https://gizmodo.com/streamer-xqc-is-rage-prompting-a-video-game-with-openais-help-he-should-probably-relax-2000852426)
- "If the mechanics are fun, people won't care." [Net Influencer](https://www.netinfluencer.com/xqc-vibe-coding-live-show-ai-companies-join-stream/)
- "I was root 2", speech-to-text for "I was rude to you". Fan site only. [fan timeline](https://vibecodelikexqc.com/timeline)
- Tibo: "What's XQC." then "This was meant to be. DM." [Tibo](https://x.com/thsottiaux/status/2131841555300585796)
- Tibo: "Warning. Don't do this at home kids. This will destroy your usage." [Tibo](https://x.com/thsottiaux/status/2132328102026199477)

## The Debate in Short

- **Is yelling good prompting?** The 2025 Penn State study found very rude prompts scored 84.8 percent against 80.8 percent for very polite ones, on a 50-question multiple-choice test with GPT-4o. The authors do not recommend hostility. [arXiv](https://arxiv.org/abs/2510.04950), [Teachsy](https://teachsy.io/insights/xqc-vibe-coding/). Gizmodo cites Anthropic research that politeness helps now. On the Dec 13 call Thariq called rage prompting entropy, per [Neon Gamewall](https://neongamewall.com/news/xqc-vibe-coding-clips-memes).
- **Human touch.** TechFlow argues his raw energy is what polished AI output lacks. [TechFlow](https://www.techflowpost.com/en-US/article/36189/xqc-ai-swarm-unlimited-gpt-6-3-astra-quota-human-touch).
- **PR stunt.** mlllm.io calls lab engineers on stream PR, not validation. FourWeekMBA notes neither OpenAI nor the Grok Bot team called it a company event. TBPN treated it as a distribution story. [mlllm](https://mlllm.io/articles/4079-streamer-xqc-spent-8-200-on-ai-agents-and-deleted-the-result-calling-it-viruses/), [FourWeekMBA](https://fourweekmba.com/ai-openai-grok-bot-engineers-went-live-with-xqc-post-hit-1-8m/).
- **Slop.** Know Your Meme logs slop criticism. Joma Tech says the games are bad. TalkEsport cites critics who say prompting is not game design.

## What This Research Could Not Find

- **Dec 17 and Dec 18.** I found no coverage of new events on these two days. The latest dated item is a clip posted Dec 16 at 20:59 ET about an Astra loop that built a Tramell Tillman model. Do not fill these days with guesses.
- **X search was down.** The X reader channel failed, so view counts come from articles, not live reads.
- **"Sol" account.** I did not find a reacting account called Sol. Ask Atharva for the handle.
- **Hacker News and Reddit.** No HN thread on xQc turned up. The one Reddit thread found is "xQc gives Astra her first work orientation" on r/LivestreamFail, Dec 12. [Reddit](https://www.reddit.com/r/LivestreamFail/comments/1yjerqa/xqc_gives_astra_her_first_work_orientation/).
- **Dates.** Timeline dates use US Eastern stream nights. Tweet times come from decoding X status IDs, so they are exact for posts, not for the moment on stream.

## Clip Accounts Worth Embedding

@drahirt (tri), @alexmichael, @PogCrumbs, @topgamerely, @xQc_dailyy, @konemuted, @xQcChatMessages, @yoxics, @vishalvinjapuri, @wirelyss, @coco_not_01. Each one appears with status links in [timeline.json](../data/timeline.json).
