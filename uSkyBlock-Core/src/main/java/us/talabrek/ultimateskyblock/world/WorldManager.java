package us.talabrek.ultimateskyblock.world;

import com.google.inject.Inject;
import com.google.inject.Singleton;
import org.apache.commons.lang3.Validate;
import org.bukkit.Bukkit;
import org.bukkit.Chunk;
import org.bukkit.Location;
import org.bukkit.Material;
import org.bukkit.World;
import org.bukkit.WorldCreator;
import org.bukkit.WorldType;
import org.bukkit.block.Block;
import org.bukkit.block.BlockFace;
import org.bukkit.entity.Entity;
import org.bukkit.entity.Monster;
import org.bukkit.generator.ChunkGenerator;
import org.jetbrains.annotations.NotNull;
import org.jetbrains.annotations.Nullable;
import us.talabrek.ultimateskyblock.bootstrap.PluginLog;
import us.talabrek.ultimateskyblock.config.runtime.RuntimeConfig;
import us.talabrek.ultimateskyblock.config.runtime.RuntimeConfigs;
import us.talabrek.ultimateskyblock.handler.AsyncWorldEditHandler;
import us.talabrek.ultimateskyblock.hook.HookManager;
import us.talabrek.ultimateskyblock.uSkyBlock;
import us.talabrek.ultimateskyblock.util.LocationUtil;
import us.talabrek.ultimateskyblock.util.Scheduler;

import java.io.File;
import java.lang.reflect.InvocationTargetException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.logging.Level;
import java.util.logging.Logger;

@Singleton
public class WorldManager {
    private final Path schematicPath;
    private final HookManager hookManager;
    private final RuntimeConfigs runtimeConfigs;
    private final Scheduler scheduler;
    private final Logger logger;
    private final GeneratorMapping generatorMapping;

    public static volatile World skyBlockWorld;
    public static volatile World skyBlockNetherWorld;

    static {
        skyBlockWorld = null;
    }

    @Inject
    public WorldManager(
        @NotNull uSkyBlock plugin,
        @NotNull @PluginLog Logger logger,
        @NotNull RuntimeConfigs runtimeConfigs,
        @NotNull HookManager hookManager,
        @NotNull Scheduler scheduler
    ) {
        // Both files resolve against the process working directory, same as the server's own lookup
        this(plugin, logger, runtimeConfigs, hookManager, scheduler,
            new GeneratorMapping(Path.of("bukkit.yml"), Path.of("config", "paper-global.yml"), logger));
    }

    WorldManager(
        @NotNull uSkyBlock plugin,
        @NotNull Logger logger,
        @NotNull RuntimeConfigs runtimeConfigs,
        @NotNull HookManager hookManager,
        @NotNull Scheduler scheduler,
        @NotNull GeneratorMapping generatorMapping
    ) {
        this.schematicPath = plugin.getDataFolder().toPath().resolve("schematics").resolve("spawn.schem");
        this.hookManager = hookManager;
        this.runtimeConfigs = runtimeConfigs;
        this.logger = logger;
        this.scheduler = scheduler;
        this.generatorMapping = generatorMapping;
    }

    /**
     * Get the {@link ChunkRegenerator} for the given {@link World}.
     *
     * @param world World to get the ChunkRegenerator for.
     * @return ChunkRegenerator for the given world.
     */
    @NotNull
    public ChunkRegenerator getChunkRegenerator(@NotNull World world) {
        return new ChunkRegenerator(uSkyBlock.getInstance(), runtimeConfigs, world);
    }

    /**
     * Removes all unnamed {@link Monster}'s at the given {@link Location}.
     *
     * @param target Location to remove unnamed monsters.
     */
    public void removeCreatures(@Nullable final Location target) {
        if (!runtimeConfigs.current().island().removeCreaturesByTeleport() || target == null || target.getWorld() == null) {
            return;
        }

        final int px = target.getBlockX();
        final int py = target.getBlockY();
        final int pz = target.getBlockZ();
        for (int x = -1; x <= 1; ++x) {
            for (int z = -1; z <= 1; ++z) {
                Chunk chunk = target.getWorld().getChunkAt(
                    new Location(target.getWorld(), (px + x * 16), py, (pz + z * 16)));

                Arrays.stream(chunk.getEntities())
                    .filter(entity -> entity instanceof Monster)
                    .filter(entity -> entity.getCustomName() == null)
                    .forEach(Entity::remove);
            }
        }
    }

    /**
     * Sets the spawn location for the given {@link World} if currently unset. Creates a safe spawn location if
     * necessary by calling {@link WorldManager#createSpawn(Location)}.
     *
     * @param world        World to setup.
     * @param islandHeight Height at which islands will be created.
     * @param newlyCreated True if the world was just created on this startup.
     */
    private void setupWorld(@NotNull World world, int islandHeight, boolean newlyCreated) {
        Validate.notNull(world, "World cannot be null");

        if (!runtimeConfigs.current().advanced().manageSpawn()) {
            return;
        }

        if (LocationUtil.isEmptyLocation(world.getSpawnLocation())) {
            world.setSpawnLocation(0, islandHeight, 0);
        }

        Location spawnLocation = world.getSpawnLocation();
        if (!LocationUtil.isSafeLocation(spawnLocation)) {
            if (newlyCreated) {
                logger.info("Placing default spawn in newly created world " + world.getName() + ".");
            } else {
                // Warn the user why we're doing this, because it's a FAQ on the forums:
                logger.warning("Spawn location in " + world.getName() + " is considered unsafe. " +
                    "Placing default spawn. This check can be disabled in config.yml, option manageSpawn.");
            }
            createSpawn(spawnLocation);
        }
    }

    /**
     * Creates the world spawn at the given {@link Location}. Places the spawn schematic if
     * configured and when it exists on disk. Places a gold block with two air above it otherwise.
     *
     * @param spawnLocation Location to create the spawn at.
     */
    private void createSpawn(@NotNull Location spawnLocation) {
        Validate.notNull(spawnLocation, "SpawnLocation cannot be null");
        Validate.notNull(spawnLocation.getWorld(), "SpawnLocation#world cannot be null");

        World world = spawnLocation.getWorld();

        if (runtimeConfigs.current().general().spawnSize() > 32 && Files.exists(schematicPath)) {
            AsyncWorldEditHandler.loadIslandSchematic(schematicPath.toFile(), spawnLocation);
        } else {
            Block spawnBlock = world.getBlockAt(spawnLocation).getRelative(BlockFace.DOWN);
            spawnBlock.setType(Material.GOLD_BLOCK);
            Block air = spawnBlock.getRelative(BlockFace.UP);
            air.setType(Material.AIR);
            air.getRelative(BlockFace.UP).setType(Material.AIR);
        }
    }

    /**
     * Gets the {@link ChunkGenerator} responsible for generating chunks in the overworld skyworld.
     *
     * @return ChunkGenerator for overworld skyworld.
     */
    @NotNull
    private ChunkGenerator getOverworldGenerator() {
        try {
            String clazz = runtimeConfigs.current().advanced().chunkGenerator();
            Object generator = Class.forName(clazz).getDeclaredConstructor().newInstance();
            if (generator instanceof ChunkGenerator) {
                return (ChunkGenerator) generator;
            }
        } catch (ClassNotFoundException ex) {
            logger.log(Level.WARNING, "Invalid overworld chunk-generator configured: " + ex);
        } catch (IllegalAccessException | InstantiationException | InvocationTargetException |
                 NoSuchMethodException ex) {
            logger.log(Level.WARNING, "Unable to instantiate overworld chunk-generator: " + ex);
        }
        return new SkyBlockChunkGenerator();
    }

    /**
     * Gets the {@link ChunkGenerator} responsible for generating chunks in the nether skyworld.
     *
     * @return ChunkGenerator for nether skyworld.
     */
    @NotNull
    private ChunkGenerator getNetherGenerator() {
        try {
            String clazz = runtimeConfigs.current().nether().chunkGenerator();
            Object generator = Class.forName(clazz).getDeclaredConstructor().newInstance();
            if (generator instanceof ChunkGenerator) {
                return (ChunkGenerator) generator;
            }
        } catch (ClassNotFoundException ex) {
            logger.log(Level.WARNING, "Invalid nether chunk-generator configured: " + ex);
        } catch (IllegalAccessException | InstantiationException | InvocationTargetException |
                 NoSuchMethodException ex) {
            logger.log(Level.WARNING, "Unable to instantiate nether chunk-generator: " + ex);
        }
        return new SkyBlockNetherChunkGenerator();
    }

    /**
     * Gets a {@link ChunkGenerator} for use in a default world, as specified in the server configuration
     *
     * @param worldName Name of the world that this will be applied to
     * @param id        Unique ID, if any, that was specified to indicate which generator was requested
     * @return ChunkGenerator for use in the default world generation
     */
    @Nullable
    public ChunkGenerator getDefaultWorldGenerator(@NotNull String worldName, @Nullable String id) {
        Validate.notNull(worldName, "WorldName cannot be null");

        return ((id != null && id.endsWith("nether")) || (worldName.endsWith("nether")))
            && runtimeConfigs.current().nether().enabled()
            ? getNetherGenerator()
            : getOverworldGenerator();
    }

    /**
     * Checks whether the given {@link World} has the expected {@link ChunkGenerator} attached.
     * A world loaded by the server (default world) or another plugin without a generator keeps
     * the vanilla generator; Bukkit's createWorld() cannot change it afterwards.
     *
     * @param world     World to check.
     * @param expected  Generator the world should be using.
     * @return True if the attached generator is of the expected class, false otherwise.
     */
    static boolean hasExpectedGenerator(@NotNull World world, @NotNull ChunkGenerator expected) {
        ChunkGenerator actual = world.getGenerator();
        return actual != null && actual.getClass().getName().equals(expected.getClass().getName());
    }

    /**
     * Builds the admin-facing warning logged when a skyblock world runs without the void generator.
     *
     * @param worldName Name of the affected world.
     * @return Warning message, one entry per log line.
     */
    static List<String> wrongGeneratorWarning(@NotNull String worldName) {
        return List.of(
            "============================================================",
            "World '" + worldName + "' is loaded WITHOUT the uSkyBlock void",
            "generator. New chunks will generate regular vanilla terrain!",
            "This happens when the world is loaded before uSkyBlock can",
            "attach its generator, for example as the default world.",
            "uSkyBlock registers the generator in the server config and",
            "Multiverse automatically - usually a RESTART fixes this.",
            "If the warning persists after a restart:",
            "- Ensure bukkit.yml contains (and is writable):",
            "      worlds:",
            "        " + worldName + ":",
            "          generator: uSkyBlock",
            "  On Paper 26.4+, which has no bukkit.yml, ensure",
            "  config/paper-global.yml contains (and is writable):",
            "      world-generators:",
            "        " + worldName + ":",
            "          generator: uSkyBlock",
            "- Make sure no other plugin loads the world before",
            "  uSkyBlock created it.",
            "Already generated terrain can be removed with",
            "'/usb chunk regen <x> <z> <radius>'.",
            "============================================================");
    }

    private void warnWrongGenerator(@NotNull World world) {
        wrongGeneratorWarning(world.getName()).forEach(logger::severe);
    }

    /**
     * Checks whether a world with the given name already has saved data on disk, supporting both the
     * classic Bukkit/Spigot layout ({@code <worldContainer>/<worldName>}) and Paper 26.1+'s vanilla
     * dimension layout ({@code <mainWorld>/dimensions/minecraft/<key>}).
     *
     * @param worldName Name of the world to check.
     * @return True if saved world data already exists on disk, false otherwise.
     */
    static boolean worldExistsOnDisk(@NotNull String worldName) {
        File worldContainer = Bukkit.getWorldContainer();
        if (worldContainer != null && hasWorldData(worldContainer.toPath().resolve(worldName))) {
            return true;
        }

        Path dimensionsDir = findDimensionsDir();
        if (dimensionsDir != null) {
            String key = dimensionKey(worldName);
            if (hasWorldData(dimensionsDir.resolve("minecraft").resolve(key))) {
                return true;
            }
        }
        return false;
    }

    private static @Nullable Path findDimensionsDir() {
        List<World> worlds = Bukkit.getWorlds();
        if (worlds == null) {
            return null;
        }
        for (World loaded : worlds) {
            if (loaded == null) {
                continue;
            }
            File folder = loaded.getWorldFolder();
            if (folder == null) {
                continue;
            }
            Path path = folder.toPath();
            Path nested = path.resolve("dimensions");
            if (Files.isDirectory(nested)) {
                return nested;
            }
            Path namespaceDir = path.getParent();
            Path parent = namespaceDir != null ? namespaceDir.getParent() : null;
            if (parent != null && parent.getFileName() != null
                && "dimensions".equals(parent.getFileName().toString())
                && Files.isDirectory(parent)) {
                return parent;
            }
        }
        return null;
    }

    private static @NotNull String dimensionKey(@NotNull String worldName) {
        List<World> worlds = Bukkit.getWorlds();
        if (worlds != null && !worlds.isEmpty()) {
            World mainWorld = worlds.get(0);
            if (mainWorld != null && mainWorld.getName() != null) {
                String mainLevelName = mainWorld.getName();
                if (worldName.equals(mainLevelName)) {
                    return "overworld";
                }
                if (worldName.equals(mainLevelName + "_nether")) {
                    return "the_nether";
                }
                if (worldName.equals(mainLevelName + "_the_end")) {
                    return "the_end";
                }
            }
        }
        return worldName.toLowerCase(Locale.ENGLISH).replace(' ', '_');
    }

    private static boolean hasWorldData(@NotNull Path worldDir) {
        if (!Files.isDirectory(worldDir)) {
            return false;
        }
        return Files.exists(worldDir.resolve("level.dat"))
            || Files.exists(worldDir.resolve("uid.dat"))
            || Files.isDirectory(worldDir.resolve("region"))
            || Files.isDirectory(worldDir.resolve("data"))
            || Files.isDirectory(worldDir.resolve("DIM-1"));
    }

    /**
     * Gets the skyblock island {@link World}. Creates and/or imports the world if necessary.
     *
     * @return Skyblock island world.
     */
    @NotNull
    public synchronized World getWorld() {
        if (skyBlockWorld == null) {
            String worldName = runtimeConfigs.current().general().worldName();
            skyBlockWorld = Bukkit.getWorld(worldName);
            ChunkGenerator skyGenerator = getOverworldGenerator();
            boolean newlyCreated = false;
            if (skyBlockWorld == null
                || skyBlockWorld.canGenerateStructures()
                || !hasExpectedGenerator(skyBlockWorld, skyGenerator)) {
                newlyCreated = skyBlockWorld == null && !worldExistsOnDisk(worldName);
                skyBlockWorld = WorldCreator
                    .name(worldName)
                    .type(WorldType.NORMAL)
                    .generateStructures(false)
                    .environment(World.Environment.NORMAL)
                    .generator(skyGenerator)
                    .createWorld();
            }
            if (!hasExpectedGenerator(skyBlockWorld, skyGenerator)) {
                // createWorld() returns an already-loaded world unchanged, so the generator
                // could not be swapped; tell the admin how to fix the setup.
                warnWrongGenerator(skyBlockWorld);
            }

            scheduleOverworldSetup(skyBlockWorld, newlyCreated);
        }

        return skyBlockWorld;
    }

    /**
     * Gets the skyblock nether island {@link World}. Creates and/or imports the world if necessary. Returns null if
     * the nether is not enabled in the plugin configuration.
     *
     * @return Skyblock nether island world, or null if nether is disabled.
     */
    @Nullable
    public synchronized World getNetherWorld() {
        RuntimeConfig runtimeConfig = runtimeConfigs.current();
        if (!runtimeConfig.nether().enabled()) {
            return null;
        }

        if (skyBlockNetherWorld == null) {
            String netherWorldName = runtimeConfig.general().worldName() + "_nether";
            skyBlockNetherWorld = Bukkit.getWorld(netherWorldName);
            ChunkGenerator skyGenerator = getNetherGenerator();
            boolean newlyCreated = false;
            if (skyBlockNetherWorld == null
                || skyBlockNetherWorld.canGenerateStructures()
                || !hasExpectedGenerator(skyBlockNetherWorld, skyGenerator)) {
                newlyCreated = skyBlockNetherWorld == null && !worldExistsOnDisk(netherWorldName);
                skyBlockNetherWorld = WorldCreator
                    .name(netherWorldName)
                    .type(WorldType.NORMAL)
                    .generateStructures(false)
                    .environment(World.Environment.NETHER)
                    .generator(skyGenerator)
                    .createWorld();
            }
            if (!hasExpectedGenerator(skyBlockNetherWorld, skyGenerator)) {
                // createWorld() returns an already-loaded world unchanged, so the generator
                // could not be swapped; tell the admin how to fix the setup.
                warnWrongGenerator(skyBlockNetherWorld);
            }

            scheduleNetherSetup(skyBlockNetherWorld, newlyCreated);
        }

        return skyBlockNetherWorld;
    }

    /**
     * Checks if the given {@link World} is the skyblock island world.
     *
     * @param world World to check.
     * @return True if the given world is the skyblock island world, false otherwise.
     */
    public boolean isSkyWorld(@Nullable World world) {
        if (world == null) {
            return false;
        }

        return getWorld().getName().equalsIgnoreCase(world.getName());
    }

    /**
     * Checks if the given {@link World} is the skyblock nether island world.
     *
     * @param world World to check.
     * @return True if the given world is the skyblock nether island world, false otherwise.
     */
    public boolean isSkyNether(@Nullable World world) {
        if (world == null) {
            return false;
        }

        World netherWorld = getNetherWorld();
        return netherWorld != null && world.getName().equalsIgnoreCase(netherWorld.getName());
    }

    private void scheduleOverworldSetup(@NotNull World world, boolean newlyCreated) {
        scheduler.sync(() -> {
            generatorMapping.ensureMapping(world.getName());
            hookManager.getWorldHook().ifPresent(hook -> hook.registerOverworld(world));
            setupWorld(world, runtimeConfigs.current().island().height(), newlyCreated);
        });
    }

    private void scheduleNetherSetup(@NotNull World world, boolean newlyCreated) {
        scheduler.sync(() -> {
            generatorMapping.ensureMapping(world.getName());
            hookManager.getWorldHook().ifPresent(hook -> hook.registerNetherworld(world));
            hookManager.getInventorySyncHook().ifPresent(hook -> hook.linkNetherInventory(getWorld(), world));
            setupWorld(world, runtimeConfigs.current().island().height() / 2, newlyCreated);
        });
    }

    /**
     * Checks if the given {@link World} is associated with Ultimate Skyblock.
     *
     * @param world World to check.
     * @return True if the given world is associated with the plugin, false otherwise.
     */
    public boolean isSkyAssociatedWorld(@Nullable World world) {
        if (world == null) {
            return false;
        }

        return world.getName().startsWith(WorldManager.skyBlockWorld.getName())
            && !(world.getEnvironment() == World.Environment.NETHER && !runtimeConfigs.current().nether().enabled())
            && !(world.getEnvironment() == World.Environment.THE_END);
    }
}
