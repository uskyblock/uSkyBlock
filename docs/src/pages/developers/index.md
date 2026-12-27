---
layout: ../../layouts/Guide.astro
title: The API
pageId: api
eyebrow: The API
lead: Look up islands, their levels and the top list from your own plugin, and listen to what happens to them.
next:
  href: /developers/building/
  label: Building from source
  text: Gradle, the tests, and the test servers.
related:
  - { href: /admins/reference/placeholders/, label: Placeholders, no code needed, icon: name_tag }
  - { href: /developers/contributing/, label: Contributing, icon: writable_book }
---

The API is the `uSkyBlock-APIv2` artifact. Its classes and methods are in the
[API reference](https://uskyblock.ovh/javadocs/release/uSkyBlock-APIv2/).

<a id="getting-it"></a>

## Getting the API

The API is published to the uSkyBlock Maven repository, not to Maven Central. Add the repository and
`uSkyBlock-APIv2` as a `provided` or `compileOnly` dependency, with `VERSION` the latest release listed in the
[repository](https://uskyblock.ovh/maven/uskyblock/ovh/uskyblock/uSkyBlock-APIv2/):

```xml
<!-- Maven -->
<repositories>
  <repository>
    <id>uskyblock</id>
    <url>https://uskyblock.ovh/maven/uskyblock/</url>
  </repository>
</repositories>

<dependency>
  <groupId>ovh.uskyblock</groupId>
  <artifactId>uSkyBlock-APIv2</artifactId>
  <version>VERSION</version>
  <scope>provided</scope>
</dependency>
```

```kotlin
// Gradle (Kotlin DSL)
repositories {
    maven("https://uskyblock.ovh/maven/uskyblock/")
}

dependencies {
    compileOnly("ovh.uskyblock:uSkyBlock-APIv2:VERSION")
}
```

Declare a soft dependency so uSkyBlock loads first, and get the API once it is enabled:

```yaml
# plugin.yml
softdepend: [uSkyBlock]
```

```java
UltimateSkyblock api = UltimateSkyblockProvider.getInstance();
```

The older `uSkyBlockAPI` interface, in the artifact `uSkyBlock-Core`, still works and has island and player methods
such as `getIslandLevel(player)`, `getIslandInfo(player)` and `getTopTen()`. It is stable, but APIv2 is the direction
going forward.

## Events

The API fires Bukkit events you can listen to:

- `uSkyBlockEvent`: the base event of every uSkyBlock action
- `uSkyBlockScoreChangedEvent`: an island's score was recalculated, with the new `IslandScore`
- `CreateIslandEvent` and `RestartIslandEvent`: an island was created or restarted
- `MemberJoinedEvent` and `IslandChatEvent`: a member joined, a message in island chat

Register a listener the standard Bukkit way:

```java
@EventHandler
public void onScoreChanged(uSkyBlockScoreChangedEvent event) {
    IslandScore score = event.getScore();
    // ...
}
```

