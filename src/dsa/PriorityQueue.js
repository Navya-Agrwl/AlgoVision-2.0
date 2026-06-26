// Min-heap priority queue
export class PriorityQueue {
    heap = [];
    compare;
    constructor(comparator) {
        this.compare =
            comparator ??
                ((a, b) => {
                    if (a < b)
                        return -1;
                    if (a > b)
                        return 1;
                    return 0;
                });
    }
    insert(item) {
        this.heap.push(item);
        this.bubbleUp(this.heap.length - 1);
    }
    extractMin() {
        if (this.isEmpty())
            return undefined;
        const min = this.heap[0];
        const last = this.heap.pop();
        if (this.heap.length > 0) {
            this.heap[0] = last;
            this.bubbleDown(0);
        }
        return min;
    }
    peek() {
        return this.isEmpty() ? undefined : this.heap[0];
    }
    isEmpty() { return this.heap.length === 0; }
    size() { return this.heap.length; }
    toArray() { return [...this.heap]; }
    // -- heap internals --
    bubbleUp(index) {
        while (index > 0) {
            const parentIdx = this.parent(index);
            if (this.compare(this.heap[index], this.heap[parentIdx]) < 0) {
                this.swap(index, parentIdx);
                index = parentIdx;
            }
            else {
                break;
            }
        }
    }
    bubbleDown(index) {
        const length = this.heap.length;
        while (true) {
            let smallest = index;
            const left = this.leftChild(index);
            const right = this.rightChild(index);
            if (left < length && this.compare(this.heap[left], this.heap[smallest]) < 0) {
                smallest = left;
            }
            if (right < length && this.compare(this.heap[right], this.heap[smallest]) < 0) {
                smallest = right;
            }
            if (smallest !== index) {
                this.swap(index, smallest);
                index = smallest;
            }
            else {
                break;
            }
        }
    }
    swap(i, j) {
        [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
    }
    parent(index) { return Math.floor((index - 1) / 2); }
    leftChild(index) { return 2 * index + 1; }
    rightChild(index) { return 2 * index + 2; }
}
