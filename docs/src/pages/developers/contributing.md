---
layout: ../../layouts/Guide.astro
title: Contributing
pageId: contributing
eyebrow: Contributing
lead: uSkyBlock is open source and licensed under GPLv3. You can help by reporting bugs, suggesting features, improving translations or contributing code and documentation.
next:
  href: /developers/
  label: The API
  text: Read islands and levels from your own plugin.
related:
  - { href: /developers/building/, label: Building from source, icon: crafting_table }
  - { href: /admins/troubleshooting/#reporting-a-bug, label: What a bug report needs, icon: writable_book }
---

<a id="report-a-bug-or-wish-for-a-feature"></a>

## Report a bug or request a feature

Open an [issue on GitHub](https://github.com/uskyblock/uSkyBlock/issues): a
[bug report](https://github.com/uskyblock/uSkyBlock/issues/new?template=bug_report.md) or a
[feature request](https://github.com/uskyblock/uSkyBlock/issues/new?template=feature_request.md). Good issues are
concrete: what is wrong, what you expected instead, and who it affects.

## Improve a translation

Translations are gettext `.po` files in `uSkyBlock-Core/src/main/i18n/`, one per language in each of three folders:
`player_facing/` for what players see, `admin_ops/` for server operators and `system_debug/` for debug and log
output. If a translation is wrong, clumsy or uses the wrong Minecraft term, fix it in a pull request against the
`.po` file (editing it on GitHub is fine), or open an issue with the language, the current text and what it should
say.

Each entry pairs the English text (`msgid`) with its translation (`msgstr`). Change only the `msgstr`:

```po
msgid "** You are entering <leader>'s island."
msgstr "** Du betrittst die Insel von <leader>."
```

Keep MiniMessage tags (`<primary>`, `<cmd>`, `<newline>`, …) and placeholders (`<leader>`, `<seconds>`, …) exactly as
in the `msgid`; you may move them within the sentence, but never translate, rename or drop them. Use the terms of
`uSkyBlock-Core/src/main/i18n/glossary.yml`, so words like island, challenge and party stay the same. To try a
change, copy the file to `plugins/uSkyBlock/i18n/<locale>.po` on a server and restart it.

## Suggest a challenge

Challenge ideas are welcome: new default challenges, better rewards, smoother difficulty, better progression between
ranks. Open a [feature request](https://github.com/uskyblock/uSkyBlock/issues/new?template=feature_request.md).

## Send a pull request

- **Keep each pull request focused on one issue.** This makes it easier to review.
- When behaviour changes, add or change a test.
- Keep messages players see and config keys backward-compatible where you can.
- Describe what the change does to a running server, not just to the code.
- When the API changes, say how plugins that use it should adapt. When in doubt, open an issue first.

[Building from source](/developers/building/) shows how to build and test before you send it.

