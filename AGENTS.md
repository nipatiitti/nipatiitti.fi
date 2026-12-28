# Agent guide

nipatiitti.fi is the homepage, CV and freelance portfolio of Niilo Jaakkola. It is a SvelteKit app (Svelte 5 runes) on Cloudflare Workers, with Tailwind CSS, MapLibre maps and Drizzle on D1. The design is starting over from a clean slate, so nothing visual is settled yet.

## UI rules

These are hard rules for anything a visitor sees.

1. **No middle dots and no em dashes.** Never use `·`, `•` typed as a separator, `—` or `–` to join or separate pieces of UI text. This includes page titles, labels, metadata rows, buttons and toasts.
2. **Separate with structure instead.** If two pieces of information sit side by side, they are separate elements. Use the element that says what the content is: lists for sets of things, `dl` for label and value pairs, headings for sections, `time` for times, `button` for actions, `output` for live results. Let layout, spacing and typography show the grouping.
3. **Keep description text to a minimum.** No helper paragraphs, subtitles or captions that explain what a page or control does. If a page needs explaining, change the design until it does not.
4. **Content and design carry the meaning.** A visitor should understand a page at a glance: one clear primary action, large tap targets, the important thing biggest.
5. **Write short, concrete labels.** Name the action or the thing. Prefer a verb on buttons.

Before finishing UI work, search the changed files for `·`, `—` and `–` and remove any that would reach the screen.

## Languages

- The interface is Finnish and English.
- Use Paraglide JS (the Svelte CLI `paraglide` add-on) for all interface text. Every string a visitor sees is a typed message. No hardcoded interface text in components. Messages live in `messages/en.json` and `messages/fi.json`. English is served at the root and Finnish under `/fi`.
- Keys are `area_thing` in snake case, named by meaning and not by wording. Look in `common_` before adding a general word.
- Call messages in markup or `$derived`, never keep one in a constant, or a language switch does not reach it.
- Never glue sentences together from pieces.

## Testing

Keep testing lean. A slow suite that checks obvious things costs more than it catches.

**Test:**

- Logic where a mistake is silent and costly, such as the GitHub sync: which repos are listed and how README HTML is rewritten.
- Big seams between parts, such as server data against the pages that render it.
- A couple of end to end tests, each one a real user story played through from start to finish.

**Do not test:**

- What a trusted dependency already guarantees. A Svelte button is clickable. A Drizzle query returns rows. Do not re-prove the framework.
- Markup, styling, or that a component renders.
- Getters, plain data, one line wrappers, or anything the type checker already proves.
- The same behaviour at several levels.

**How to test well:**

- Cover the whole real input range, not a few hand picked cases.
- One strong test beats ten weak ones. Before adding a test, name the bug it would catch that no existing test catches. If you cannot, do not add it.
- The whole suite must run in seconds locally. End to end tests are the only slow ones, and there are only a couple.

## GIT

All commits should be committed without any AI or claude attributions. This includes PR's also
