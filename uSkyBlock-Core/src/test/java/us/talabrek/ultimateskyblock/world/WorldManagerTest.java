package us.talabrek.ultimateskyblock.world;

import dk.lockfuglsang.minecraft.util.BukkitServerMock;
import org.bukkit.Location;
import org.bukkit.Material;
import org.bukkit.Server;
import org.bukkit.World;
import org.bukkit.WorldCreator;
import org.bukkit.block.Block;
import org.bukkit.block.BlockFace;
import org.bukkit.configuration.file.YamlConfiguration;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.mockito.MockedStatic;
import us.talabrek.ultimateskyblock.config.PluginConfigLoader;
import us.talabrek.ultimateskyblock.config.runtime.RuntimeConfig;
import us.talabrek.ultimateskyblock.config.runtime.RuntimeConfigFactory;
import us.talabrek.ultimateskyblock.config.runtime.RuntimeConfigs;
import us.talabrek.ultimateskyblock.gameobject.GameObjectFactory;
import us.talabrek.ultimateskyblock.hook.HookManager;
import us.talabrek.ultimateskyblock.uSkyBlock;
import us.talabrek.ultimateskyblock.util.LocationUtil;
import us.talabrek.ultimateskyblock.util.Scheduler;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicReference;
import java.util.logging.Handler;
import java.util.logging.Level;
import java.util.logging.LogRecord;
import java.util.logging.Logger;
import java.util.stream.Collectors;

import static org.hamcrest.MatcherAssert.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.is;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.CALLS_REAL_METHODS;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.mockStatic;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

public class WorldManagerTest {

    @TempDir
    Path tempDir;

    private Server server;
    private Logger logger;
    private WorldManager worldManager;
    private TestLogHandler logHandler;

    @BeforeEach
    public void setUp() throws Exception {
        server = BukkitServerMock.setupServerMock();
        when(server.getWorldContainer()).thenReturn(tempDir.resolve("worlds").toFile());
        when(server.getWorlds()).thenReturn(List.of());
        WorldManager.skyBlockWorld = null;
        WorldManager.skyBlockNetherWorld = null;

        logHandler = new TestLogHandler();
        logger = Logger.getAnonymousLogger();
        logger.setUseParentHandlers(false);
        logger.addHandler(logHandler);

        worldManager = createWorldManager(new YamlConfiguration(), false);
    }

    private WorldManager createWorldManager(YamlConfiguration config, boolean runSyncImmediately) {
        config.setDefaults(PluginConfigLoader.loadBundledConfig());
        // Separate logger for the factory: config loading may log on its own, which would
        // pollute the assertions on logHandler.
        RuntimeConfig runtimeConfig =
            new RuntimeConfigFactory(new GameObjectFactory(), Logger.getAnonymousLogger()).load(config);
        RuntimeConfigs runtimeConfigs = mock(RuntimeConfigs.class);
        when(runtimeConfigs.current()).thenReturn(runtimeConfig);

        uSkyBlock plugin = mock(uSkyBlock.class);
        when(plugin.getDataFolder()).thenReturn(tempDir.resolve("plugin-data").toFile());

        Scheduler scheduler = mock(Scheduler.class);
        if (runSyncImmediately) {
            when(scheduler.sync(any(Runnable.class))).thenAnswer(invocation -> {
                invocation.getArgument(0, Runnable.class).run();
                return null;
            });
        }

        return new WorldManager(
            plugin, logger, runtimeConfigs, mock(HookManager.class), scheduler, mock(GeneratorMapping.class));
    }

    @AfterEach
    public void tearDown() {
        WorldManager.skyBlockWorld = null;
        WorldManager.skyBlockNetherWorld = null;
    }

    @Test
    public void getWorldWarnsWhenLoadedWorldKeepsWrongGenerator() {
        // Simulates the level-name / generator-less Multiverse case: the world is already
        // loaded with the vanilla generator, and Bukkit's createWorld() returns it unchanged.
        World loaded = mock(World.class);
        when(loaded.getName()).thenReturn("skyworld");
        when(loaded.getGenerator()).thenReturn(null);
        when(server.getWorld("skyworld")).thenReturn(loaded);
        when(server.createWorld(any(WorldCreator.class))).thenReturn(loaded);

        World result = worldManager.getWorld();

        assertThat(result, is(loaded));
        assertThat(logHandler.severeMessages(), containsString("generator: uSkyBlock"));
        assertThat(logHandler.severeMessages(), containsString("skyworld"));
    }

    @Test
    public void getWorldStaysQuietWhenGeneratorIsAttached() {
        World created = mock(World.class);
        when(created.getName()).thenReturn("skyworld");
        when(created.getGenerator()).thenReturn(new SkyBlockChunkGenerator());
        when(server.getWorld("skyworld")).thenReturn(null);
        when(server.createWorld(any(WorldCreator.class))).thenReturn(created);

        worldManager.getWorld();

        assertThat(logHandler.severeMessages(), is(""));
    }

    @Test
    public void hasExpectedGeneratorIsFalseWhenNoGeneratorAttached() {
        World world = mock(World.class);
        when(world.getGenerator()).thenReturn(null);

        assertFalse(WorldManager.hasExpectedGenerator(world, new SkyBlockChunkGenerator()));
    }

    @Test
    public void hasExpectedGeneratorIsTrueForSameGeneratorClass() {
        World world = mock(World.class);
        when(world.getGenerator()).thenReturn(new SkyBlockChunkGenerator());

        assertTrue(WorldManager.hasExpectedGenerator(world, new SkyBlockChunkGenerator()));
    }

    @Test
    public void hasExpectedGeneratorIsFalseForDifferentGeneratorClass() {
        World world = mock(World.class);
        when(world.getGenerator()).thenReturn(new SkyBlockNetherChunkGenerator());

        assertFalse(WorldManager.hasExpectedGenerator(world, new SkyBlockChunkGenerator()));
    }

    @Test
    public void wrongGeneratorWarningContainsActionableInstructions() {
        List<String> lines = WorldManager.wrongGeneratorWarning("skyworld");

        String joined = String.join("\n", lines);
        assertThat(joined, containsString("skyworld"));
        assertThat(joined, containsString("worlds:"));
        assertThat(joined, containsString("world-generators:"));
        assertThat(joined, containsString("generator: uSkyBlock"));
        assertThat(joined, containsString("/usb chunk regen"));
    }

    @Test
    public void newlyCreatedOverworldPlacesDefaultSpawnWithoutWarning() {
        WorldManager manager = createWorldManager(new YamlConfiguration(), true);
        World created = mock(World.class);
        when(created.getName()).thenReturn("skyworld");
        when(created.getGenerator()).thenReturn(new SkyBlockChunkGenerator());
        SpawnBlocks blocks = SpawnBlocks.attach(created, new Location(created, 0.5, 150, 0.5));
        when(server.getWorld("skyworld")).thenReturn(null);
        when(server.createWorld(any(WorldCreator.class))).thenReturn(created);

        try (MockedStatic<LocationUtil> locationUtil = mockLocationSafety(false)) {
            manager.getWorld();
        }

        assertThat(logHandler.warningMessages(), is(""));
        assertThat(logHandler.infoMessages(), containsString("skyworld"));
        verify(blocks.ground()).setType(Material.GOLD_BLOCK);
        verify(blocks.feet()).setType(Material.AIR);
        verify(blocks.head()).setType(Material.AIR);
    }

    @Test
    public void newlyCreatedNetherPlacesDefaultSpawnWithoutWarning() {
        YamlConfiguration config = new YamlConfiguration();
        config.set("nether.enabled", true);
        WorldManager manager = createWorldManager(config, true);

        World createdNether = mock(World.class);
        when(createdNether.getName()).thenReturn("skyworld_nether");
        when(createdNether.getGenerator()).thenReturn(new SkyBlockNetherChunkGenerator());
        SpawnBlocks blocks = SpawnBlocks.attach(createdNether, new Location(createdNether, 0, 75, 0));
        when(server.getWorld("skyworld_nether")).thenReturn(null);
        when(server.createWorld(any(WorldCreator.class))).thenReturn(createdNether);

        try (MockedStatic<LocationUtil> locationUtil = mockLocationSafety(false)) {
            manager.getNetherWorld();
        }

        assertThat(logHandler.warningMessages(), is(""));
        assertThat(logHandler.infoMessages(), containsString("skyworld_nether"));
        verify(blocks.ground()).setType(Material.GOLD_BLOCK);
        verify(blocks.feet()).setType(Material.AIR);
        verify(blocks.head()).setType(Material.AIR);
    }

    @Test
    public void newlyCreatedOverworldWithEmptySpawnSetsSpawnAndPlacesWithoutWarning() {
        WorldManager manager = createWorldManager(new YamlConfiguration(), true);
        World created = mock(World.class);
        when(created.getName()).thenReturn("skyworld");
        when(created.getGenerator()).thenReturn(new SkyBlockChunkGenerator());

        AtomicReference<Location> spawnRef = new AtomicReference<>(new Location(created, 0, 0, 0));
        when(created.getSpawnLocation()).thenAnswer(inv -> spawnRef.get());
        when(created.setSpawnLocation(anyInt(), anyInt(), anyInt())).thenAnswer(inv -> {
            int x = inv.getArgument(0);
            int y = inv.getArgument(1);
            int z = inv.getArgument(2);
            spawnRef.set(new Location(created, x, y, z));
            return true;
        });

        Block ground = mock(Block.class);
        Block feet = mock(Block.class);
        Block head = mock(Block.class);
        when(feet.getRelative(BlockFace.DOWN)).thenReturn(ground);
        when(feet.getRelative(BlockFace.UP)).thenReturn(head);
        when(ground.getRelative(BlockFace.UP)).thenReturn(feet);
        when(created.getBlockAt(any(Location.class))).thenReturn(feet);

        when(server.getWorld("skyworld")).thenReturn(null);
        when(server.createWorld(any(WorldCreator.class))).thenReturn(created);

        try (MockedStatic<LocationUtil> locationUtil = mockLocationSafety(false)) {
            manager.getWorld();
        }

        verify(created).setSpawnLocation(0, 150, 0);
        assertThat(logHandler.warningMessages(), is(""));
        assertThat(logHandler.infoMessages(), containsString("skyworld"));
        verify(ground).setType(Material.GOLD_BLOCK);
    }

    @Test
    public void existingWorldWithUnsafeSpawnLogsWarningAndRestoresDefaultSpawn() throws IOException {
        Path worldDir = tempDir.resolve("worlds").resolve("skyworld");
        Files.createDirectories(worldDir);
        Files.createFile(worldDir.resolve("level.dat"));

        WorldManager manager = createWorldManager(new YamlConfiguration(), true);
        World existing = mock(World.class);
        when(existing.getName()).thenReturn("skyworld");
        when(existing.getGenerator()).thenReturn(new SkyBlockChunkGenerator());
        SpawnBlocks blocks = SpawnBlocks.attach(existing, new Location(existing, 0.5, 150, 0.5));
        when(server.getWorld("skyworld")).thenReturn(null);
        when(server.createWorld(any(WorldCreator.class))).thenReturn(existing);

        try (MockedStatic<LocationUtil> locationUtil = mockLocationSafety(false)) {
            manager.getWorld();
        }

        assertThat(logHandler.warningMessages(), containsString("Spawn location in skyworld is considered unsafe"));
        assertThat(logHandler.warningMessages(), containsString("manageSpawn"));
        verify(blocks.ground()).setType(Material.GOLD_BLOCK);
        verify(blocks.feet()).setType(Material.AIR);
        verify(blocks.head()).setType(Material.AIR);
    }

    @Test
    public void existingPaperDimensionWorldWithUnsafeSpawnLogsWarningAndRestoresDefaultSpawn() throws IOException {
        Path mainWorldDir = tempDir.resolve("worlds").resolve("world");
        Path dimDir = mainWorldDir.resolve("dimensions").resolve("minecraft").resolve("skyworld_nether");
        Files.createDirectories(dimDir.resolve("region"));

        World mainWorld = mock(World.class);
        when(mainWorld.getName()).thenReturn("world");
        when(mainWorld.getWorldFolder()).thenReturn(mainWorldDir.toFile());
        when(server.getWorlds()).thenReturn(List.of(mainWorld));

        YamlConfiguration config = new YamlConfiguration();
        config.set("nether.enabled", true);
        WorldManager manager = createWorldManager(config, true);

        World existingNether = mock(World.class);
        when(existingNether.getName()).thenReturn("skyworld_nether");
        when(existingNether.getGenerator()).thenReturn(new SkyBlockNetherChunkGenerator());
        SpawnBlocks blocks = SpawnBlocks.attach(existingNether, new Location(existingNether, 0, 75, 0));
        when(server.getWorld("skyworld_nether")).thenReturn(null);
        when(server.createWorld(any(WorldCreator.class))).thenReturn(existingNether);

        try (MockedStatic<LocationUtil> locationUtil = mockLocationSafety(false)) {
            manager.getNetherWorld();
        }

        assertThat(logHandler.warningMessages(), containsString("Spawn location in skyworld_nether is considered unsafe"));
        verify(blocks.ground()).setType(Material.GOLD_BLOCK);
    }

    @Test
    public void alreadyLoadedWorldWithUnsafeSpawnLogsWarningAndRestoresDefaultSpawn() {
        WorldManager manager = createWorldManager(new YamlConfiguration(), true);
        World loaded = mock(World.class);
        when(loaded.getName()).thenReturn("skyworld");
        when(loaded.getGenerator()).thenReturn(new SkyBlockChunkGenerator());
        when(loaded.canGenerateStructures()).thenReturn(false);
        SpawnBlocks blocks = SpawnBlocks.attach(loaded, new Location(loaded, 0.5, 150, 0.5));
        when(server.getWorld("skyworld")).thenReturn(loaded);

        try (MockedStatic<LocationUtil> locationUtil = mockLocationSafety(false)) {
            manager.getWorld();
        }

        assertThat(logHandler.warningMessages(), containsString("Spawn location in skyworld is considered unsafe"));
        verify(blocks.ground()).setType(Material.GOLD_BLOCK);
    }

    @Test
    public void existingWorldWithSafeSpawnDoesNotWarnOrOverwrite() throws IOException {
        Path worldDir = tempDir.resolve("worlds").resolve("skyworld");
        Files.createDirectories(worldDir);
        Files.createFile(worldDir.resolve("level.dat"));

        WorldManager manager = createWorldManager(new YamlConfiguration(), true);
        World existing = mock(World.class);
        when(existing.getName()).thenReturn("skyworld");
        when(existing.getGenerator()).thenReturn(new SkyBlockChunkGenerator());
        SpawnBlocks blocks = SpawnBlocks.attach(existing, new Location(existing, 0.5, 150, 0.5));
        when(server.getWorld("skyworld")).thenReturn(null);
        when(server.createWorld(any(WorldCreator.class))).thenReturn(existing);

        try (MockedStatic<LocationUtil> locationUtil = mockLocationSafety(true)) {
            manager.getWorld();
        }

        assertThat(logHandler.warningMessages(), is(""));
        assertThat(logHandler.infoMessages(), is(""));
        verify(blocks.ground(), never()).setType(any());
        verify(blocks.feet(), never()).setType(any());
        verify(blocks.head(), never()).setType(any());
    }

    @Test
    public void manageSpawnDisabledSkipsCheckOnNewAndExistingWorlds() throws IOException {
        YamlConfiguration config = new YamlConfiguration();
        config.set("options.advanced.manageSpawn", false);

        // Newly created world
        WorldManager newWorldManager = createWorldManager(config, true);
        World created = mock(World.class);
        when(created.getName()).thenReturn("skyworld");
        when(created.getGenerator()).thenReturn(new SkyBlockChunkGenerator());
        SpawnBlocks newBlocks = SpawnBlocks.attach(created, new Location(created, 0, 0, 0));
        when(server.getWorld("skyworld")).thenReturn(null);
        when(server.createWorld(any(WorldCreator.class))).thenReturn(created);

        try (MockedStatic<LocationUtil> locationUtil = mockLocationSafety(false)) {
            newWorldManager.getWorld();
        }

        assertThat(logHandler.warningMessages(), is(""));
        assertThat(logHandler.infoMessages(), is(""));
        verify(created, never()).setSpawnLocation(anyInt(), anyInt(), anyInt());
        verify(newBlocks.ground(), never()).setType(any());

        // Pre-existing world with unsafe spawn
        WorldManager.skyBlockWorld = null;
        Path worldDir = tempDir.resolve("worlds").resolve("skyworld");
        Files.createDirectories(worldDir);
        Files.createFile(worldDir.resolve("level.dat"));

        WorldManager existingWorldManager = createWorldManager(config, true);
        World existing = mock(World.class);
        when(existing.getName()).thenReturn("skyworld");
        when(existing.getGenerator()).thenReturn(new SkyBlockChunkGenerator());
        SpawnBlocks existingBlocks = SpawnBlocks.attach(existing, new Location(existing, 0.5, 150, 0.5));
        when(server.createWorld(any(WorldCreator.class))).thenReturn(existing);

        try (MockedStatic<LocationUtil> locationUtil = mockLocationSafety(false)) {
            existingWorldManager.getWorld();
        }

        assertThat(logHandler.warningMessages(), is(""));
        assertThat(logHandler.infoMessages(), is(""));
        verify(existingBlocks.ground(), never()).setType(any());
    }

    @Test
    public void worldExistsOnDiskDetectsClassicAndPaperLayouts() throws IOException {
        assertFalse(WorldManager.worldExistsOnDisk("skyworld"));

        // Empty folder is not an existing world
        Path classicDir = tempDir.resolve("worlds").resolve("skyworld");
        Files.createDirectories(classicDir);
        assertFalse(WorldManager.worldExistsOnDisk("skyworld"));

        // Classic uid.dat marks it as existing
        Files.createFile(classicDir.resolve("uid.dat"));
        assertTrue(WorldManager.worldExistsOnDisk("skyworld"));

        // Paper 26.1+ layout where getWorldFolder() points to the nested overworld dimension directory
        Path overworldDim = tempDir.resolve("worlds").resolve("world")
            .resolve("dimensions").resolve("minecraft").resolve("overworld");
        Path customDim = tempDir.resolve("worlds").resolve("world")
            .resolve("dimensions").resolve("minecraft").resolve("custom_sky");
        Files.createDirectories(overworldDim);
        Files.createDirectories(customDim);
        Files.createFile(customDim.resolve("paper-world.yml"));

        World mainWorld = mock(World.class);
        when(mainWorld.getName()).thenReturn("world");
        when(mainWorld.getWorldFolder()).thenReturn(overworldDim.toFile());
        when(server.getWorlds()).thenReturn(List.of(mainWorld));

        // Only paper-world.yml without world data directories is still treated as new
        assertFalse(WorldManager.worldExistsOnDisk("Custom Sky"));

        Files.createDirectories(customDim.resolve("data"));
        assertTrue(WorldManager.worldExistsOnDisk("Custom Sky"));

        // Paper 26.1+ maps <mainWorld>_nether to dimensions/minecraft/the_nether
        Path theNetherDim = tempDir.resolve("worlds").resolve("world")
            .resolve("dimensions").resolve("minecraft").resolve("the_nether");
        assertFalse(WorldManager.worldExistsOnDisk("world_nether"));
        Files.createDirectories(theNetherDim.resolve("region"));
        assertTrue(WorldManager.worldExistsOnDisk("world_nether"));
    }

    // Material.isSolid() inside LocationUtil.isSafeLocation() requires a live server Registry.
    private static MockedStatic<LocationUtil> mockLocationSafety(boolean safe) {
        MockedStatic<LocationUtil> locationUtil = mockStatic(LocationUtil.class, CALLS_REAL_METHODS);
        locationUtil.when(() -> LocationUtil.isSafeLocation(any())).thenReturn(safe);
        return locationUtil;
    }

    private record SpawnBlocks(Block ground, Block feet, Block head) {
        static SpawnBlocks attach(World world, Location spawnLocation) {
            Block ground = mock(Block.class);
            Block feet = mock(Block.class);
            Block head = mock(Block.class);
            when(feet.getRelative(BlockFace.DOWN)).thenReturn(ground);
            when(feet.getRelative(BlockFace.UP)).thenReturn(head);
            when(ground.getRelative(BlockFace.UP)).thenReturn(feet);
            when(world.getSpawnLocation()).thenReturn(spawnLocation);
            when(world.getBlockAt(spawnLocation)).thenReturn(feet);
            return new SpawnBlocks(ground, feet, head);
        }
    }

    private static final class TestLogHandler extends Handler {
        private final List<LogRecord> records = new ArrayList<>();

        @Override
        public void publish(LogRecord record) {
            records.add(record);
        }

        @Override
        public void flush() {
        }

        @Override
        public void close() {
        }

        String severeMessages() {
            return messagesAt(Level.SEVERE);
        }

        String warningMessages() {
            return messagesAt(Level.WARNING);
        }

        String infoMessages() {
            return messagesAt(Level.INFO);
        }

        private String messagesAt(Level level) {
            return records.stream()
                .filter(record -> record.getLevel() == level)
                .map(LogRecord::getMessage)
                .collect(Collectors.joining("\n"));
        }
    }
}
