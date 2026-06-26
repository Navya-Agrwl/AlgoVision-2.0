// Knapsack problem — 0/1 (DP) and fractional (greedy)
// 0/1 knapsack via bottom-up DP, O(n × capacity)
export function knapsack01(items, capacity) {
    const n = items.length;
    const intCapacity = Math.floor(capacity);
    const steps = [];
    // dp[i][w] = max value using items[0..i-1] with capacity w
    const dp = Array.from({ length: n + 1 }, () => new Array(intCapacity + 1).fill(0));
    for (let i = 1; i <= n; i++) {
        const item = items[i - 1];
        for (let w = 0; w <= intCapacity; w++) {
            if (item.weight > w) {
                // item too heavy
                dp[i][w] = dp[i - 1][w];
                steps.push({ itemIndex: i - 1, capacity: w, value: dp[i][w], included: false });
            }
            else {
                const withoutItem = dp[i - 1][w];
                const withItem = dp[i - 1][w - item.weight] + item.value;
                if (withItem > withoutItem) {
                    dp[i][w] = withItem;
                    steps.push({ itemIndex: i - 1, capacity: w, value: dp[i][w], included: true });
                }
                else {
                    dp[i][w] = withoutItem;
                    steps.push({ itemIndex: i - 1, capacity: w, value: dp[i][w], included: false });
                }
            }
        }
    }
    // backtrack to find selected items
    const selectedItems = [];
    let remainingCapacity = intCapacity;
    for (let i = n; i > 0; i--) {
        if (dp[i][remainingCapacity] !== dp[i - 1][remainingCapacity]) {
            selectedItems.push(items[i - 1]);
            remainingCapacity -= items[i - 1].weight;
        }
    }
    selectedItems.reverse(); // restore original order
    const totalWeight = selectedItems.reduce((sum, item) => sum + item.weight, 0);
    return { maxValue: dp[n][intCapacity], selectedItems, totalWeight, dpTable: dp, steps };
}
// fractional knapsack via greedy — sort by value/weight ratio, O(n log n)
export function fractionalKnapsack(items, capacity) {
    // sort by descending value/weight ratio
    const sortedItems = [...items].sort((a, b) => b.value / b.weight - a.value / a.weight);
    const fractions = {};
    const selectedItems = [];
    const steps = [];
    let remainingCapacity = capacity;
    let totalValue = 0;
    let totalWeight = 0;
    // init all fractions to 0
    for (const item of items)
        fractions[item.id] = 0;
    for (const item of sortedItems) {
        if (remainingCapacity <= 0) {
            // knapsack full, skip
            steps.push({ item, fractionTaken: 0, remainingCapacity, accumulatedValue: totalValue });
            continue;
        }
        if (item.weight <= remainingCapacity) {
            // take whole item
            fractions[item.id] = 1;
            totalValue += item.value;
            totalWeight += item.weight;
            remainingCapacity -= item.weight;
            selectedItems.push(item);
            steps.push({ item, fractionTaken: 1, remainingCapacity, accumulatedValue: totalValue });
        }
        else {
            // take partial
            const fraction = remainingCapacity / item.weight;
            fractions[item.id] = fraction;
            totalValue += item.value * fraction;
            totalWeight += remainingCapacity;
            remainingCapacity = 0;
            selectedItems.push(item);
            steps.push({ item, fractionTaken: fraction, remainingCapacity, accumulatedValue: totalValue });
        }
    }
    return { maxValue: totalValue, selectedItems, totalWeight, fractions, steps };
}
