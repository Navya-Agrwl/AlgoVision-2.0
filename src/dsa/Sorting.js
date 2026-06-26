// Sorting algorithms with step recording for visualization
// snapshot the current sorting state
function recordStep(array, comparing, swapping, sorted) {
    return { array: [...array], comparing, swapping, sorted: [...sorted] };
}
// merge sort — O(n log n), records every comparison and merge write
export function mergeSort(arr) {
    const workingArray = [...arr];
    const steps = [];
    const sortedIndices = new Set();
    steps.push(recordStep(workingArray, null, null, sortedIndices));
    mergeSortHelper(workingArray, 0, workingArray.length - 1, steps, sortedIndices);
    // mark everything sorted
    for (let i = 0; i < workingArray.length; i++)
        sortedIndices.add(i);
    steps.push(recordStep(workingArray, null, null, sortedIndices));
    return { sorted: [...workingArray], steps };
}
function mergeSortHelper(array, left, right, steps, sortedIndices) {
    if (left >= right)
        return;
    const mid = Math.floor((left + right) / 2);
    mergeSortHelper(array, left, mid, steps, sortedIndices);
    mergeSortHelper(array, mid + 1, right, steps, sortedIndices);
    merge(array, left, mid, right, steps, sortedIndices);
}
function merge(array, left, mid, right, steps, sortedIndices) {
    const leftPart = array.slice(left, mid + 1);
    const rightPart = array.slice(mid + 1, right + 1);
    let i = 0, j = 0, k = left;
    while (i < leftPart.length && j < rightPart.length) {
        // compare front elements
        steps.push(recordStep(array, [left + i, mid + 1 + j], null, sortedIndices));
        if (leftPart[i] <= rightPart[j]) {
            array[k] = leftPart[i];
            steps.push(recordStep(array, null, [left + i, k], sortedIndices));
            i++;
        }
        else {
            array[k] = rightPart[j];
            steps.push(recordStep(array, null, [mid + 1 + j, k], sortedIndices));
            j++;
        }
        k++;
    }
    // flush remaining left
    while (i < leftPart.length) {
        array[k] = leftPart[i];
        steps.push(recordStep(array, null, [left + i, k], sortedIndices));
        i++;
        k++;
    }
    // flush remaining right
    while (j < rightPart.length) {
        array[k] = rightPart[j];
        steps.push(recordStep(array, null, [mid + 1 + j, k], sortedIndices));
        j++;
        k++;
    }
    // if this merge covers the full array, mark merged range sorted
    if (left === 0 && right === array.length - 1) {
        for (let idx = left; idx <= right; idx++)
            sortedIndices.add(idx);
    }
}
// quick sort — Lomuto partition, records comparisons and swaps
export function quickSort(arr) {
    const workingArray = [...arr];
    const steps = [];
    const sortedIndices = new Set();
    steps.push(recordStep(workingArray, null, null, sortedIndices));
    quickSortHelper(workingArray, 0, workingArray.length - 1, steps, sortedIndices);
    // mark everything sorted
    for (let i = 0; i < workingArray.length; i++)
        sortedIndices.add(i);
    steps.push(recordStep(workingArray, null, null, sortedIndices));
    return { sorted: [...workingArray], steps };
}
function quickSortHelper(array, low, high, steps, sortedIndices) {
    if (low >= high) {
        // single element is trivially sorted
        if (low === high) {
            sortedIndices.add(low);
            steps.push(recordStep(array, null, null, sortedIndices));
        }
        return;
    }
    const pivotIndex = lomutoPartition(array, low, high, steps, sortedIndices);
    // pivot is in its final position
    sortedIndices.add(pivotIndex);
    steps.push(recordStep(array, null, null, sortedIndices));
    quickSortHelper(array, low, pivotIndex - 1, steps, sortedIndices);
    quickSortHelper(array, pivotIndex + 1, high, steps, sortedIndices);
}
function lomutoPartition(array, low, high, steps, sortedIndices) {
    const pivot = array[high];
    let i = low - 1;
    for (let j = low; j < high; j++) {
        // compare against pivot
        steps.push(recordStep(array, [j, high], null, sortedIndices));
        if (array[j] <= pivot) {
            i++;
            if (i !== j) {
                // swap elements
                [array[i], array[j]] = [array[j], array[i]];
                steps.push(recordStep(array, null, [i, j], sortedIndices));
            }
        }
    }
    // place pivot in correct position
    const pivotFinalIndex = i + 1;
    if (pivotFinalIndex !== high) {
        [array[pivotFinalIndex], array[high]] = [array[high], array[pivotFinalIndex]];
        steps.push(recordStep(array, null, [pivotFinalIndex, high], sortedIndices));
    }
    return pivotFinalIndex;
}
