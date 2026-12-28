package us.talabrek.ultimateskyblock.island;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import us.talabrek.ultimateskyblock.api.IslandLevel;

import java.lang.reflect.Field;
import java.util.ArrayList;
import java.util.List;

import static org.hamcrest.MatcherAssert.assertThat;
import static org.hamcrest.Matchers.empty;
import static org.hamcrest.Matchers.is;
import static org.mockito.Mockito.CALLS_REAL_METHODS;
import static org.mockito.Mockito.mock;

public class IslandLogicRanksTest {
    private final List<IslandLevel> ranks = new ArrayList<>();
    private IslandLogic islandLogic;

    @BeforeEach
    public void setUp() throws Exception {
        for (int i = 0; i < 25; i++) {
            ranks.add(mock(IslandLevel.class));
        }
        islandLogic = mock(IslandLogic.class, CALLS_REAL_METHODS);
        Field field = IslandLogic.class.getDeclaredField("ranks");
        field.setAccessible(true);
        field.set(islandLogic, ranks);
    }

    @Test
    public void getRanksReturnsEveryPage() {
        assertThat(islandLogic.getRanks(0, 10), is(ranks.subList(0, 10)));
        assertThat(islandLogic.getRanks(10, 10), is(ranks.subList(10, 20)));
        assertThat(islandLogic.getRanks(20, 10), is(ranks.subList(20, 25)));
        assertThat(islandLogic.getRanks(25, 10), is(empty()));
        assertThat(islandLogic.getRanks(5, Integer.MAX_VALUE), is(ranks.subList(5, 25)));
    }
}
