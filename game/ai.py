import heapq

def heuristic(a, b):
    return abs(a[0] - b[0]) + abs(a[1] - b[1])

def neighbors(node, cols, rows):
    x, y = node
    for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
        nx, ny = x+dx, y+dy
        if 0 <= nx < cols and 0 <= ny < rows:
            yield (nx, ny)

def find_path(start, goal, blocked_set, cols, rows):
    """A* on a grid. blocked_set contains strings 'x,y' or tuples (x,y). Returns list of [x,y] or None."""
    start = tuple(start)
    goal = tuple(goal)
    blocked = set()
    for b in blocked_set:
        if isinstance(b, str):
            parts = b.split(',')
            blocked.add((int(parts[0]), int(parts[1])))
        else:
            blocked.add(tuple(b))

    open_heap = []
    heapq.heappush(open_heap, (0 + heuristic(start, goal), 0, start, None))
    came_from = {}
    gscore = {start: 0}
    closed = set()

    while open_heap:
        f, g, current, parent = heapq.heappop(open_heap)
        if current in closed:
            continue
        closed.add(current)
        came_from[current] = parent
        if current == goal:
            # reconstruct path
            path = []
            node = current
            while node is not None:
                path.append([node[0], node[1]])
                node = came_from.get(node)
            path.reverse()
            return path

        for nb in neighbors(current, cols, rows):
            if nb in blocked and nb != goal:
                continue
            tentative_g = g + 1
            if tentative_g < gscore.get(nb, 1_000_000):
                gscore[nb] = tentative_g
                heapq.heappush(open_heap, (tentative_g + heuristic(nb, goal), tentative_g, nb, current))

    return None
