package us.talabrek.ultimateskyblock.island;

import org.bukkit.NamespacedKey;
import org.bukkit.block.Biome;
import org.bukkit.configuration.file.YamlConfiguration;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import us.talabrek.ultimateskyblock.config.runtime.RuntimeConfigs;
import us.talabrek.ultimateskyblock.uSkyBlock;

import java.io.File;
import java.lang.reflect.Proxy;
import java.nio.file.Path;

import static org.hamcrest.MatcherAssert.assertThat;
import static org.hamcrest.Matchers.is;
import static org.mockito.Mockito.mock;

public class IslandInfoBiomeTest {
    @TempDir
    Path tempDir;

    @Test
    public void setBiomeKeepsTheNamespaceOfDataPackBiomes() throws Exception {
        assertThat(storedBiome(new NamespacedKey("terralith", "volcanic/crater")), is("terralith:volcanic/crater"));
    }

    @Test
    public void setBiomeStoresVanillaBiomesWithoutNamespace() throws Exception {
        assertThat(storedBiome(NamespacedKey.minecraft("ocean")), is("ocean"));
    }

    private String storedBiome(NamespacedKey key) throws Exception {
        File file = tempDir.resolve("island.yml").toFile();
        YamlConfiguration config = new YamlConfiguration();
        config.set("version", 3);
        config.save(file);
        // A proxy rather than a mock: initializing Biome needs a running server's registry.
        Biome biome = (Biome) Proxy.newProxyInstance(Biome.class.getClassLoader(), new Class<?>[]{Biome.class},
            (proxy, method, args) -> method.getName().equals("getKey") ? key : null);

        IslandInfo islandInfo = new IslandInfo("island", mock(uSkyBlock.class), mock(RuntimeConfigs.class), tempDir);
        islandInfo.setBiome(biome);
        islandInfo.saveToFile();

        return YamlConfiguration.loadConfiguration(file).getString("general.biome");
    }
}
