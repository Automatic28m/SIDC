"""Priority-flood drainage routing, flow accumulation and Height Above Nearest Drainage."""
import heapq

import numpy as np


def burn(dem, channel, depth_m):
    """Copy of the surface with mapped channels lowered, so routing follows them."""
    return np.where(channel, dem - depth_m, dem)


def route(dem):
    """Return (down, order): the flat index each cell drains to (-1 at the grid edge)
    and the cells in the order they were reached, outlets first."""
    rows, cols = dem.shape
    z = dem.ravel().tolist()
    down, seen, order, heap = [-1] * len(z), [False] * len(z), [], []
    for i in range(len(z)):
        r, c = divmod(i, cols)
        if r in (0, rows - 1) or c in (0, cols - 1):
            seen[i] = True
            heapq.heappush(heap, (z[i], i))
    while heap:
        level, i = heapq.heappop(heap)
        order.append(i)
        r, c = divmod(i, cols)
        for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)):
            y, x = r + dr, c + dc
            if 0 <= y < rows and 0 <= x < cols:
                j = y * cols + x
                if not seen[j]:
                    seen[j] = True
                    down[j] = i
                    heapq.heappush(heap, (max(z[j], level), j))
    return np.array(down, dtype=np.int64), np.array(order, dtype=np.int64)


def accumulate(down, order):
    """Number of cells draining through each cell, itself included."""
    acc = [1] * len(down)
    d = down.tolist()
    for i in reversed(order.tolist()):
        if d[i] != -1:
            acc[d[i]] += acc[i]
    return np.array(acc, dtype=np.int64)


def hand(dem, down, order, stream):
    """Height of each cell above the first stream cell on its drainage path."""
    z = dem.ravel().tolist()
    d, s = down.tolist(), stream.tolist()
    base = [0.0] * len(z)
    for i in order.tolist():
        base[i] = z[i] if s[i] or d[i] == -1 else base[d[i]]
    return np.maximum(np.array(z) - np.array(base), 0)
