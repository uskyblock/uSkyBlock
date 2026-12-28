package us.talabrek.ultimateskyblock.island;

import org.bukkit.OfflinePlayer;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import us.talabrek.ultimateskyblock.config.runtime.RuntimeConfigs;
import us.talabrek.ultimateskyblock.uSkyBlock;

import java.nio.file.Path;

import static org.hamcrest.MatcherAssert.assertThat;
import static org.hamcrest.Matchers.is;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doReturn;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.spy;
import static org.mockito.Mockito.verify;

public class IslandInfoBanTest {
    @TempDir
    Path tempDir;

    @Test
    public void banPlayerWithoutInitializerBansThePlayer() throws Exception {
        IslandInfo islandInfo = spy(new IslandInfo("island", mock(uSkyBlock.class), mock(RuntimeConfigs.class), tempDir));
        OfflinePlayer target = mock(OfflinePlayer.class);
        doReturn(true).when(islandInfo).banPlayer(target, null);
        doReturn(true).when(islandInfo).trustPlayer(target, null);

        assertThat(islandInfo.banPlayer(target), is(true));

        verify(islandInfo).banPlayer(target, null);
        verify(islandInfo, never()).trustPlayer(any(), any());
    }
}
