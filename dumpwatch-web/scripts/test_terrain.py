import unittest
import numpy as np
from terrain import route, accumulate, hand, burn


class TerrainTest(unittest.TestCase):
    # a valley draining west to east along the middle row, with a pit at column 2
    dem = np.array([[9, 9, 9, 9, 9],
                    [5, 4, 1, 3, 2],
                    [9, 9, 9, 9, 9]], dtype='float64')

    def test_every_cell_reaches_the_edge_even_through_a_pit(self):
        down, order = route(self.dem)
        for start in range(self.dem.size):
            i, steps = start, 0
            while down[i] != -1:
                i, steps = down[i], steps + 1
                self.assertLess(steps, 50)

    def test_accumulation_counts_every_cell_once_at_the_outlets(self):
        down, order = route(self.dem)
        acc = accumulate(down, order)
        self.assertEqual(acc[down == -1].sum(), self.dem.size)

    def test_hand_is_height_above_the_stream_cell_downstream(self):
        # edge cells are outlets, so the hillside under test sits inside the grid
        dem = np.array([[20, 20, 20, 20],
                        [20,  8,  9, 20],
                        [ 3,  2,  2,  1],
                        [20, 20, 20, 20]], dtype='float64')
        down, order = route(dem)
        stream = np.zeros(dem.size, dtype=bool)
        stream[8:12] = True
        h = hand(dem, down, order, stream).reshape(dem.shape)
        self.assertEqual(h[2].tolist(), [0, 0, 0, 0])
        self.assertTrue(6 <= h[1, 1] <= 7)
        self.assertTrue(7 <= h[1, 2] <= 8)

    def test_routing_follows_a_burned_channel_that_the_raw_surface_hides(self):
        # trees on the banks make the real channel (row 2) look higher than row 1
        dem = np.array([[20, 20, 20, 20, 20],
                        [20,  5,  4,  3,  2],
                        [ 8,  8,  8,  8,  8],
                        [20, 20, 20, 20, 20]], dtype='float64')
        channel = np.zeros(dem.shape, dtype=bool)
        channel[2] = True
        down, _ = route(burn(dem, channel, 10))
        self.assertEqual(down[1 * 5 + 1] // 5, 2)      # the hillside drains into the channel
        self.assertEqual(dem[2, 2], 8)                 # the real surface is left unchanged


if __name__ == '__main__':
    unittest.main()
