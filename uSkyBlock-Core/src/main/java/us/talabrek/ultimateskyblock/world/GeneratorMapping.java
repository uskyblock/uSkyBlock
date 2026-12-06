package us.talabrek.ultimateskyblock.world;

import org.bukkit.configuration.InvalidConfigurationException;
import org.bukkit.configuration.file.YamlConfiguration;
import org.jetbrains.annotations.NotNull;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.logging.Logger;

/**
 * Maintains the server's world-to-generator mapping for the skyblock worlds.
 * The plugin generator association is not stored in the world data. When the skyblock world is the
 * default world ({@code level-name}), the server loads it before any plugin can attach a generator, so
 * this mapping is the only way it gets the void generator there.
 * <p>
 * Spigot and Paper up to 26.3 read the mapping from {@code worlds.<name>.generator} in bukkit.yml. Paper
 * 26.4 merges bukkit.yml into its own configuration: it converts the file at the first start, removes it,
 * and reads {@code world-generators.<name>.generator} in {@code config/paper-global.yml} instead. The
 * mapping is written to bukkit.yml while that file exists, otherwise to paper-global.yml.
 * <p>
 * Only missing entries are added; existing values are never overwritten. Changes take effect on the next
 * server start.
 */
public class GeneratorMapping {

    private static final String GENERATOR_NAME = "uSkyBlock";

    private final Path bukkitYml;
    private final Path paperGlobalYml;
    private final Logger logger;

    public GeneratorMapping(@NotNull Path bukkitYml, @NotNull Path paperGlobalYml, @NotNull Logger logger) {
        this.bukkitYml = bukkitYml;
        this.paperGlobalYml = paperGlobalYml;
        this.logger = logger;
    }

    /**
     * Ensures the server maps the given world to the uSkyBlock generator. Adds the entry when missing,
     * leaves any existing generator untouched, and only logs on failure.
     *
     * @param worldName Name of the world to register the generator for.
     */
    public void ensureMapping(@NotNull String worldName) {
        if (Files.exists(bukkitYml)) {
            ensureMapping(bukkitYml, "worlds", worldName);
        } else if (Files.exists(paperGlobalYml)) {
            ensureMapping(paperGlobalYml, "world-generators", worldName);
        } else {
            logger.warning("Neither " + bukkitYml.toAbsolutePath() + " nor " + paperGlobalYml.toAbsolutePath()
                + " found, cannot register the world generator for '" + worldName + "'.");
        }
    }

    private void ensureMapping(@NotNull Path file, @NotNull String section, @NotNull String worldName) {
        String fileName = file.getFileName().toString();
        YamlConfiguration config = new YamlConfiguration();
        try {
            config.load(file.toFile());
        } catch (IOException | InvalidConfigurationException e) {
            logger.warning("Could not read " + fileName + " to register the generator for '"
                + worldName + "': " + e.getMessage());
            return;
        }
        String path = section + "." + worldName + ".generator";
        String existing = config.getString(path);
        if (existing == null || existing.isEmpty()) {
            config.set(path, GENERATOR_NAME);
            try {
                config.save(file.toFile());
                logger.info("Registered generator '" + GENERATOR_NAME + "' for world '" + worldName
                    + "' in " + fileName + ", so the world keeps its void generator on every load path.");
            } catch (IOException e) {
                logger.warning("Could not write " + fileName + " to register the generator for '"
                    + worldName + "': " + e.getMessage());
            }
        } else if (!existing.equals(GENERATOR_NAME)) {
            logger.warning(fileName + " maps world '" + worldName + "' to generator '" + existing
                + "' instead of '" + GENERATOR_NAME + "'. Leaving it unchanged - make sure it is a void generator.");
        }
    }
}
