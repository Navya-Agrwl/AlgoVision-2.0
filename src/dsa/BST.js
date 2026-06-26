export class BSTNode {
    value;
    left = null;
    right = null;
    constructor(value) { this.value = value; }
}
export class BST {
    root = null;
    _size = 0;
    compare;
    constructor(comparator) {
        this.compare = comparator;
    }
    get size() { return this._size; }
    // duplicates go right
    insert(value) {
        this.root = this.insertNode(this.root, value);
        this._size++;
    }
    search(value) {
        return this.searchNode(this.root, value);
    }
    delete(value) {
        const prevSize = this._size;
        this.root = this.deleteNode(this.root, value);
        if (this._size === prevSize) { /* not found */ }
    }
    inOrder() {
        const result = [];
        this.inOrderTraversal(this.root, result);
        return result;
    }
    preOrder() {
        const result = [];
        this.preOrderTraversal(this.root, result);
        return result;
    }
    postOrder() {
        const result = [];
        this.postOrderTraversal(this.root, result);
        return result;
    }
    min() {
        if (!this.root)
            return undefined;
        return this.findMin(this.root).value;
    }
    max() {
        if (!this.root)
            return undefined;
        let node = this.root;
        while (node.right)
            node = node.right;
        return node.value;
    }
    // values in [low, high], sorted
    rangeSearch(low, high) {
        const result = [];
        this.rangeSearchHelper(this.root, low, high, result);
        return result;
    }
    // empty tree = 0, single node = 1
    height() {
        return this.computeHeight(this.root);
    }
    insertNode(node, value) {
        if (node === null)
            return new BSTNode(value);
        const cmp = this.compare(value, node.value);
        if (cmp < 0) {
            node.left = this.insertNode(node.left, value);
        }
        else {
            node.right = this.insertNode(node.right, value);
        }
        return node;
    }
    searchNode(node, value) {
        if (node === null)
            return null;
        const cmp = this.compare(value, node.value);
        if (cmp === 0)
            return node;
        if (cmp < 0)
            return this.searchNode(node.left, value);
        return this.searchNode(node.right, value);
    }
    deleteNode(node, value) {
        if (node === null)
            return null;
        const cmp = this.compare(value, node.value);
        if (cmp < 0) {
            node.left = this.deleteNode(node.left, value);
            return node;
        }
        if (cmp > 0) {
            node.right = this.deleteNode(node.right, value);
            return node;
        }
        // found it
        this._size--;
        // leaf node
        if (node.left === null && node.right === null)
            return null;
        // one child
        if (node.left === null)
            return node.right;
        if (node.right === null)
            return node.left;
        // two children - replace with in-order successor
        const successor = this.findMin(node.right);
        node.value = successor.value;
        // bump size because recursive delete will decrement again
        this._size++;
        node.right = this.deleteNode(node.right, successor.value);
        return node;
    }
    findMin(node) {
        let current = node;
        while (current.left)
            current = current.left;
        return current;
    }
    inOrderTraversal(node, result) {
        if (node === null)
            return;
        this.inOrderTraversal(node.left, result);
        result.push(node.value);
        this.inOrderTraversal(node.right, result);
    }
    preOrderTraversal(node, result) {
        if (node === null)
            return;
        result.push(node.value);
        this.preOrderTraversal(node.left, result);
        this.preOrderTraversal(node.right, result);
    }
    postOrderTraversal(node, result) {
        if (node === null)
            return;
        this.postOrderTraversal(node.left, result);
        this.postOrderTraversal(node.right, result);
        result.push(node.value);
    }
    rangeSearchHelper(node, low, high, result) {
        if (node === null)
            return;
        // might have matches in left subtree
        if (this.compare(node.value, low) > 0) {
            this.rangeSearchHelper(node.left, low, high, result);
        }
        // node is in range
        if (this.compare(node.value, low) >= 0 && this.compare(node.value, high) <= 0) {
            result.push(node.value);
        }
        // might have matches in right subtree
        if (this.compare(node.value, high) < 0) {
            this.rangeSearchHelper(node.right, low, high, result);
        }
    }
    computeHeight(node) {
        if (node === null)
            return 0;
        return 1 + Math.max(this.computeHeight(node.left), this.computeHeight(node.right));
    }
}
