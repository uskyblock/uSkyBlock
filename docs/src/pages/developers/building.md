---
layout: ../../layouts/Guide.astro
title: Building from source
pageId: building
eyebrow: Building from source
lead: Build the plugin jar with the Gradle wrapper and Java 21. The build also runs the unit tests.
next:
  href: /developers/contributing/
  label: Contributing
  text: Bug reports, translations and pull requests.
related:
  - { href: /developers/, label: The API, icon: redstone }
  - { href: 'https://github.com/uskyblock/uSkyBlock', label: The repository on GitHub, icon: chest }
---

## Build it

The build needs Java 21; the Gradle wrapper is included, and a normal build needs no other tools.

```bash
./gradlew build
```

The jar is `uSkyBlock-Plugin/build/libs/uSkyBlock.jar`.

<a id="how-it-fits-together"></a>

## How it fits together

uSkyBlock is a standard Bukkit plugin. Its main parts:

- **Island management** creates, stores and regenerates island regions with WorldEdit schematics and WorldGuard
  region protection.
- **Parties** handle island membership and each member's permissions.
- **Challenges** check requirements and track completion.
- **An async job queue** runs heavy work, such as island generation, deletion and chunk regeneration, off the main
  thread.
- **Adventure and MiniMessage** format every text players see.
- **Translations** are gettext `.po` files in the repository; see below.
- **Economy** comes from an optional Vault hook; without Vault, the plugin works on.

## Translations in the code

Every text players see is translatable and written in [MiniMessage](https://docs.papermc.io/adventure/minimessage/format/).
`I18nUtil` and `Msg` have the methods:

| Method | Returns | Use for |
|---|---|---|
| `tr("message")` | `Component` | Translate a string and get a Component back |
| `sendTr(sender, "message")` | nothing | Translate and send it to a player or sender |
| `sendErrorTr(sender, "message")` | nothing | The same, styled as an error |
| `marktr("message")` | `String` | Mark a string for extraction without translating it, as for command descriptions |

Placeholders are `TagResolver` arguments, built with the helpers of
`us.talabrek.ultimateskyblock.message.Placeholder`: `number()`, `unparsed()`, `component()` and `legacy()`.

```java
sendTr(player, "Your rank is: <rank>.", number("rank", rank.getRank(), PRIMARY));
```

A `// I18N:` comment above a tricky string gives translators context; it goes into the templates.

**When you add, remove or change a translatable string**, rebuild the templates with `./gradlew translation`, which
needs the [gettext tools](https://www.gnu.org/software/gettext/), and commit the updated `.pot` files. It extracts the
strings into three domains, `player_facing`, `admin_ops` and `system_debug`, by the source file's package; the
classification rules are in `uSkyBlock-Core/build.gradle.kts`. The pull request checks fail when the committed
templates are out of date. You don't need to translate new strings: until a language has a translation, players see
the English, and the maintainers translate them.

At start, translations load from the `i18n.zip` in the jar, the `po/` resources in the jar, and last
`plugins/uSkyBlock/i18n/` on disk, the admins' own. The server's language is `language` in `config.yml`, and
`/usb lang` switches it.

<a id="tests"></a>

## The live-server tests

A harness runs uSkyBlock on real Paper and Spigot servers, apart from the normal Gradle build. GitHub Actions runs
the four lanes of the supported versions (`paper-min`, `paper-max`, `spigot-min`, `spigot-max`) on every push to
`master` and every pull request, and `paper-canary`, the newest Paper, every night. The Minecraft versions come from
`minecraftVersions` in `gradle.properties`: `-min` is the first, `-max` the last.

Each lane plays the scenarios with presence clients, built on MCProtocolLib, then restarts the server without them
for the persistence checks. The server, the clients and the classifier run on Java 25; the plugin's own bytecode is
Java 21.

```bash
scripts/ittest/run --lane paper-max
scripts/ittest/run --lane paper-max --minecraft 26.2 --paper-build 56
scripts/ittest/run --lane paper-min --keep
```

A run ends `PASS` (0), `FAIL` (10, a uSkyBlock check failed) or `HARNESS-ERROR` (20, the setup, a client or a timeout).
Every run writes `run-manifest.json`, the verdicts and the server and client logs. Adding a Minecraft version to
`minecraftVersions` means adding its MCProtocolLib build, by protocol number, to `mcProtocolLib` in
`scripts/ittest/artifacts.json`; the harness page in
[the repository](https://github.com/uskyblock/uSkyBlock/blob/master/docs/src/developers/live-server-harness.md) has
the steps.

