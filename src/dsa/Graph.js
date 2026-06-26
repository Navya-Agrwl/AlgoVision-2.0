// weighted undirected graph backed by adjacency list
export class Graph {
    nodes = new Map();
    adjacencyList = new Map();
    addNode(node) {
        this.nodes.set(node.id, node);
        if (!this.adjacencyList.has(node.id)) {
            this.adjacencyList.set(node.id, []);
        }
    }
    removeNode(id) {
        this.nodes.delete(id);
        this.adjacencyList.delete(id);
        // clean up edges pointing to the deleted node
        for (const [, neighbors] of this.adjacencyList) {
            const idx = neighbors.findIndex((e) => e.nodeId === id);
            if (idx !== -1)
                neighbors.splice(idx, 1);
        }
    }
    addEdge(from, to, weight) {
        if (!this.adjacencyList.has(from))
            throw new Error(`Node "${from}" does not exist.`);
        if (!this.adjacencyList.has(to))
            throw new Error(`Node "${to}" does not exist.`);
        const fromList = this.adjacencyList.get(from);
        const toList = this.adjacencyList.get(to);
        // update or add from → to
        const existingFrom = fromList.find((e) => e.nodeId === to);
        if (existingFrom) {
            existingFrom.weight = weight;
        }
        else {
            fromList.push({ nodeId: to, weight });
        }
        // update or add to → from (undirected)
        const existingTo = toList.find((e) => e.nodeId === from);
        if (existingTo) {
            existingTo.weight = weight;
        }
        else {
            toList.push({ nodeId: from, weight });
        }
    }
    removeEdge(from, to) {
        const fromList = this.adjacencyList.get(from);
        if (fromList) {
            const idx = fromList.findIndex((e) => e.nodeId === to);
            if (idx !== -1)
                fromList.splice(idx, 1);
        }
        const toList = this.adjacencyList.get(to);
        if (toList) {
            const idx = toList.findIndex((e) => e.nodeId === from);
            if (idx !== -1)
                toList.splice(idx, 1);
        }
    }
    getNeighbors(id) {
        return this.adjacencyList.get(id) ?? [];
    }
    getNodes() {
        return Array.from(this.nodes.values());
    }
    // each undirected edge appears once
    getEdges() {
        const edges = [];
        const seen = new Set();
        for (const [from, neighbors] of this.adjacencyList) {
            for (const { nodeId: to, weight } of neighbors) {
                const key = from < to ? `${from}::${to}` : `${to}::${from}`;
                if (!seen.has(key)) {
                    seen.add(key);
                    edges.push({ from, to, weight });
                }
            }
        }
        return edges;
    }
    getNode(id) {
        return this.nodes.get(id);
    }
    hasNode(id) {
        return this.nodes.has(id);
    }
    hasEdge(from, to) {
        const list = this.adjacencyList.get(from);
        return list ? list.some((e) => e.nodeId === to) : false;
    }
    bfs(startId) {
        if (!this.adjacencyList.has(startId)) {
            throw new Error(`Start node "${startId}" does not exist.`);
        }
        const visited = [];
        const visitedSet = new Set();
        const queue = [startId];
        visitedSet.add(startId);
        const steps = [];
        while (queue.length > 0) {
            const current = queue.shift();
            visited.push(current);
            // enqueue unvisited neighbours
            for (const { nodeId } of this.getNeighbors(current)) {
                if (!visitedSet.has(nodeId)) {
                    visitedSet.add(nodeId);
                    queue.push(nodeId);
                }
            }
            // snapshot after processing
            steps.push({ current, queue: [...queue], visited: [...visited] });
        }
        return { visited, steps };
    }
    // iterative DFS with explicit stack
    dfs(startId) {
        if (!this.adjacencyList.has(startId)) {
            throw new Error(`Start node "${startId}" does not exist.`);
        }
        const visited = [];
        const visitedSet = new Set();
        const stack = [startId];
        const steps = [];
        while (stack.length > 0) {
            const current = stack.pop();
            if (visitedSet.has(current))
                continue;
            visitedSet.add(current);
            visited.push(current);
            // push neighbours in reverse so first neighbour is visited first
            const neighbors = this.getNeighbors(current);
            for (let i = neighbors.length - 1; i >= 0; i--) {
                if (!visitedSet.has(neighbors[i].nodeId)) {
                    stack.push(neighbors[i].nodeId);
                }
            }
            // snapshot after processing
            steps.push({ current, stack: [...stack], visited: [...visited] });
        }
        return { visited, steps };
    }
    // Dijkstra's shortest path with linear-scan priority queue
    dijkstra(startId, endId) {
        if (!this.adjacencyList.has(startId))
            throw new Error(`Start node "${startId}" does not exist.`);
        if (!this.adjacencyList.has(endId))
            throw new Error(`End node "${endId}" does not exist.`);
        const distances = {};
        const previous = {};
        const visitedSet = new Set();
        const steps = [];
        for (const id of this.nodes.keys()) {
            distances[id] = Infinity;
            previous[id] = null;
        }
        distances[startId] = 0;
        const unvisited = new Set(this.nodes.keys());
        while (unvisited.size > 0) {
            // pick nearest unvisited node
            let current = null;
            let minDist = Infinity;
            for (const id of unvisited) {
                if (distances[id] < minDist) {
                    minDist = distances[id];
                    current = id;
                }
            }
            // no reachable node left
            if (current === null || minDist === Infinity)
                break;
            unvisited.delete(current);
            visitedSet.add(current);
            // relax neighbours
            for (const { nodeId, weight } of this.getNeighbors(current)) {
                if (visitedSet.has(nodeId))
                    continue;
                const alt = distances[current] + weight;
                if (alt < distances[nodeId]) {
                    distances[nodeId] = alt;
                    previous[nodeId] = current;
                }
            }
            // snapshot
            steps.push({
                current,
                distances: { ...distances },
                visited: Array.from(visitedSet),
                previous: { ...previous },
            });
            // early exit if target settled
            if (current === endId)
                break;
        }
        // reconstruct path
        const path = [];
        let at = endId;
        while (at !== null) {
            path.unshift(at);
            at = previous[at];
        }
        // unreachable if path doesn't start at source
        if (path[0] !== startId) {
            return { path: [], distance: Infinity, steps };
        }
        return { path, distance: distances[endId], steps };
    }
}
