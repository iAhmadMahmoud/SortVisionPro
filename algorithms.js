/**
 * Sorting Algorithms Module
 * Implements 6 core sorting algorithms with visualization support
 */

class SortingAlgorithms {
    constructor(visualizer) {
        this.visualizer = visualizer;
    }

    /**
     * QUICK SORT
     * Time: O(n log n) average, O(n²) worst
     * Space: O(log n)
     */
    async quickSort(arr, left = 0, right = arr.length - 1) {
        if (left < right) {
            const pivotIndex = await this.partition(arr, left, right);
            await this.quickSort(arr, left, pivotIndex - 1);
            await this.quickSort(arr, pivotIndex + 1, right);
        }
        return arr;
    }

    async partition(arr, left, right) {
        const pivot = arr[right];
        await this.visualizer.markPivot(right);
        let i = left - 1;

        for (let j = left; j < right; j++) {
            await this.visualizer.compare(j, right);
            this.visualizer.stats.comparisons++;
            
            if (arr[j] < pivot) {
                i++;
                await this.visualizer.swap(arr, i, j);
                this.visualizer.stats.swaps++;
            }
        }

        await this.visualizer.swap(arr, i + 1, right);
        this.visualizer.stats.swaps++;
        await this.visualizer.clearPivot(right);
        
        return i + 1;
    }

    /**
     * MERGE SORT
     * Time: O(n log n)
     * Space: O(n)
     */
    async mergeSort(arr, left = 0, right = arr.length - 1) {
        if (left < right) {
            const mid = Math.floor((left + right) / 2);
            await this.mergeSort(arr, left, mid);
            await this.mergeSort(arr, mid + 1, right);
            await this.merge(arr, left, mid, right);
        }
        return arr;
    }

    async merge(arr, left, mid, right) {
        const leftArr = arr.slice(left, mid + 1);
        const rightArr = arr.slice(mid + 1, right + 1);
        
        let i = 0, j = 0, k = left;

        while (i < leftArr.length && j < rightArr.length) {
            await this.visualizer.compare(left + i, mid + 1 + j);
            this.visualizer.stats.comparisons++;

            if (leftArr[i] <= rightArr[j]) {
                arr[k] = leftArr[i];
                i++;
            } else {
                arr[k] = rightArr[j];
                j++;
            }
            
            this.visualizer.stats.accesses++;
            await this.visualizer.updateSingle(k, arr[k]);
            k++;
        }

        while (i < leftArr.length) {
            arr[k] = leftArr[i];
            await this.visualizer.updateSingle(k, arr[k]);
            this.visualizer.stats.accesses++;
            i++;
            k++;
        }

        while (j < rightArr.length) {
            arr[k] = rightArr[j];
            await this.visualizer.updateSingle(k, arr[k]);
            this.visualizer.stats.accesses++;
            j++;
            k++;
        }
    }

    /**
     * HEAP SORT
     * Time: O(n log n)
     * Space: O(1)
     */
    async heapSort(arr) {
        const n = arr.length;

        // Build max heap
        for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
            await this.heapify(arr, n, i);
        }

        // Extract elements from heap
        for (let i = n - 1; i > 0; i--) {
            await this.visualizer.swap(arr, 0, i);
            this.visualizer.stats.swaps++;
            await this.heapify(arr, i, 0);
        }

        return arr;
    }

    async heapify(arr, n, i) {
        let largest = i;
        const left = 2 * i + 1;
        const right = 2 * i + 2;

        if (left < n) {
            await this.visualizer.compare(left, largest);
            this.visualizer.stats.comparisons++;
            if (arr[left] > arr[largest]) {
                largest = left;
            }
        }

        if (right < n) {
            await this.visualizer.compare(right, largest);
            this.visualizer.stats.comparisons++;
            if (arr[right] > arr[largest]) {
                largest = right;
            }
        }

        if (largest !== i) {
            await this.visualizer.swap(arr, i, largest);
            this.visualizer.stats.swaps++;
            await this.heapify(arr, n, largest);
        }
    }

    /**
     * BUBBLE SORT
     * Time: O(n²)
     * Space: O(1)
     */
    async bubbleSort(arr) {
        const n = arr.length;
        
        for (let i = 0; i < n - 1; i++) {
            let swapped = false;
            
            for (let j = 0; j < n - i - 1; j++) {
                await this.visualizer.compare(j, j + 1);
                this.visualizer.stats.comparisons++;
                
                if (arr[j] > arr[j + 1]) {
                    await this.visualizer.swap(arr, j, j + 1);
                    this.visualizer.stats.swaps++;
                    swapped = true;
                }
            }
            
            // Mark the last element as sorted
            await this.visualizer.markSorted(n - i - 1);
            
            // Optimization: if no swaps, array is sorted
            if (!swapped) break;
        }
        
        // Mark remaining elements as sorted
        for (let i = 0; i < n; i++) {
            await this.visualizer.markSorted(i);
        }
        
        return arr;
    }

    /**
     * SELECTION SORT
     * Time: O(n²)
     * Space: O(1)
     */
    async selectionSort(arr) {
        const n = arr.length;
        
        for (let i = 0; i < n - 1; i++) {
            let minIdx = i;
            await this.visualizer.markPivot(minIdx);
            
            for (let j = i + 1; j < n; j++) {
                await this.visualizer.compare(j, minIdx);
                this.visualizer.stats.comparisons++;
                
                if (arr[j] < arr[minIdx]) {
                    await this.visualizer.clearPivot(minIdx);
                    minIdx = j;
                    await this.visualizer.markPivot(minIdx);
                }
            }
            
            if (minIdx !== i) {
                await this.visualizer.swap(arr, i, minIdx);
                this.visualizer.stats.swaps++;
            }
            
            await this.visualizer.clearPivot(minIdx);
            await this.visualizer.markSorted(i);
        }
        
        await this.visualizer.markSorted(n - 1);
        return arr;
    }

    /**
     * INSERTION SORT
     * Time: O(n²)
     * Space: O(1)
     */
    async insertionSort(arr) {
        const n = arr.length;
        
        for (let i = 1; i < n; i++) {
            const key = arr[i];
            let j = i - 1;
            
            await this.visualizer.markPivot(i);
            
            while (j >= 0) {
                await this.visualizer.compare(j, i);
                this.visualizer.stats.comparisons++;
                
                if (arr[j] > key) {
                    arr[j + 1] = arr[j];
                    await this.visualizer.updateSingle(j + 1, arr[j + 1]);
                    this.visualizer.stats.accesses++;
                    j--;
                } else {
                    break;
                }
            }
            
            arr[j + 1] = key;
            await this.visualizer.updateSingle(j + 1, key);
            await this.visualizer.clearPivot(i);
            this.visualizer.stats.accesses++;
        }
        
        // Mark all as sorted
        for (let i = 0; i < n; i++) {
            await this.visualizer.markSorted(i);
        }
        
        return arr;
    }
}
