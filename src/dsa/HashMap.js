// HashMap with separate chaining and DJB2 hashing
export class HashMap {
    buckets;
    count = 0;
    capacity;
    LOAD_FACTOR_THRESHOLD = 0.75;
    constructor(initialCapacity = 16) {
        this.capacity = initialCapacity > 0 ? initialCapacity : 16;
        this.buckets = new Array(this.capacity).fill(null).map(() => []);
    }
    set(key, value) {
        const index = this.hash(key);
        const bucket = this.buckets[index];
        // update existing
        for (const entry of bucket) {
            if (entry.key === key) {
                entry.value = value;
                return;
            }
        }
        bucket.push({ key, value });
        this.count++;
        if (this.getLoadFactor() > this.LOAD_FACTOR_THRESHOLD) {
            this.resize();
        }
    }
    get(key) {
        const index = this.hash(key);
        for (const entry of this.buckets[index]) {
            if (entry.key === key)
                return entry.value;
        }
        return undefined;
    }
    has(key) {
        const index = this.hash(key);
        for (const entry of this.buckets[index]) {
            if (entry.key === key)
                return true;
        }
        return false;
    }
    delete(key) {
        const index = this.hash(key);
        const bucket = this.buckets[index];
        for (let i = 0; i < bucket.length; i++) {
            if (bucket[i].key === key) {
                bucket.splice(i, 1);
                this.count--;
                return true;
            }
        }
        return false;
    }
    size() { return this.count; }
    entries() {
        const result = [];
        for (const bucket of this.buckets) {
            for (const entry of bucket)
                result.push([entry.key, entry.value]);
        }
        return result;
    }
    keys() {
        const result = [];
        for (const bucket of this.buckets) {
            for (const entry of bucket)
                result.push(entry.key);
        }
        return result;
    }
    values() {
        const result = [];
        for (const bucket of this.buckets) {
            for (const entry of bucket)
                result.push(entry.value);
        }
        return result;
    }
    getLoadFactor() {
        return this.count / this.capacity;
    }
    // DJB2 hash
    hash(key) {
        const str = String(key);
        let hash = 5381;
        for (let i = 0; i < str.length; i++) {
            hash = (hash * 33 + str.charCodeAt(i)) | 0;
        }
        return Math.abs(hash) % this.capacity;
    }
    // double capacity, rehash everything
    resize() {
        const oldBuckets = this.buckets;
        this.capacity *= 2;
        this.buckets = new Array(this.capacity).fill(null).map(() => []);
        this.count = 0;
        for (const bucket of oldBuckets) {
            for (const entry of bucket)
                this.set(entry.key, entry.value);
        }
    }
}
