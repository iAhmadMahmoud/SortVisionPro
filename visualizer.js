/**
 * Sorting Visualizer - Main Controller
 * Handles canvas rendering, user input, and orchestration
 */

class SortingVisualizer {
    constructor() {
        // Canvas setup
        this.canvas = document.getElementById('visualizer');
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
        
        // Array and state
        this.array = [];
        this.arraySize = 50;
        this.isSorting = false;
        this.sortedIndices = new Set();
        this.comparingIndices = new Set();
        this.pivotIndex = null;
        
        // Animation settings
        this.baseDelay = 100; // milliseconds
        this.currentDelay = 100;
        
        // Statistics
        this.stats = {
            comparisons: 0,
            swaps: 0,
            accesses: 0,
            startTime: 0
        };
        
        // Algorithm handler
        this.algorithms = new SortingAlgorithms(this);
        
        // DOM elements
        this.elements = {
            algorithm: document.getElementById('algorithm'),
            arraySize: document.getElementById('arraySize'),
            arraySizeValue: document.getElementById('arraySizeValue'),
            speed: document.getElementById('speed'),
            speedValue: document.getElementById('speedValue'),
            manualInput: document.getElementById('manualInput'),
            generateBtn: document.getElementById('generateBtn'),
            setManualBtn: document.getElementById('setManualBtn'),
            startBtn: document.getElementById('startBtn'),
            comparisons: document.getElementById('comparisons'),
            swaps: document.getElementById('swaps'),
            accesses: document.getElementById('accesses'),
            timeElapsed: document.getElementById('timeElapsed')
        };
        
        this.initializeEventListeners();
        this.generateArray();
        this.draw();
    }

    /**
     * Initialize event listeners
     */
    initializeEventListeners() {
        // Array size slider
        this.elements.arraySize.addEventListener('input', (e) => {
            this.arraySize = parseInt(e.target.value);
            this.elements.arraySizeValue.textContent = this.arraySize;
            if (!this.isSorting) {
                this.generateArray();
            }
        });

        // Speed slider (inverse: higher value = faster)
        this.elements.speed.addEventListener('input', (e) => {
            const speed = parseInt(e.target.value);
            this.elements.speedValue.textContent = speed;
            // Map 1-100 to 200-10ms (inverse)
            this.currentDelay = Math.max(10, 210 - (speed * 2));
        });

        // Generate button
        this.elements.generateBtn.addEventListener('click', () => {
            if (!this.isSorting) {
                this.generateArray();
            }
        });

        // Set manual array button
        this.elements.setManualBtn.addEventListener('click', () => {
            if (!this.isSorting) {
                this.setManualArray();
            }
        });

        // Manual input - press Enter to set array
        this.elements.manualInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !this.isSorting) {
                this.setManualArray();
            }
        });

        // Start button
        this.elements.startBtn.addEventListener('click', async () => {
            if (!this.isSorting) {
                await this.startSorting();
            }
        });

        // Window resize
        window.addEventListener('resize', () => {
            this.resizeCanvas();
            this.draw();
        });
    }

    /**
     * Resize canvas to container size
     */
    resizeCanvas() {
        const container = this.canvas.parentElement;
        const rect = container.getBoundingClientRect();
        
        // Set display size
        this.canvas.style.width = '100%';
        this.canvas.style.height = '500px';
        
        // Set actual size in memory (scaled for retina)
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = rect.width * dpr;
        this.canvas.height = 500 * dpr;
        
        // Scale context
        this.ctx.scale(dpr, dpr);
        
        // Store logical dimensions
        this.width = rect.width;
        this.height = 500;
    }

    /**
     * Generate a new random array
     */
    generateArray() {
        this.array = [];
        this.sortedIndices.clear();
        this.comparingIndices.clear();
        this.pivotIndex = null;
        
        for (let i = 0; i < this.arraySize; i++) {
            this.array.push(Math.floor(Math.random() * (this.height - 40)) + 10);
        }
        
        this.resetStats();
        this.draw();
    }

    /**
     * Set array from manual input
     */
    setManualArray() {
        const input = this.elements.manualInput.value.trim();
        
        if (!input) {
            alert('Please enter comma-separated numbers');
            return;
        }
        
        try {
            // Parse input
            const values = input.split(',').map(str => {
                const num = parseFloat(str.trim());
                if (isNaN(num)) {
                    throw new Error(`Invalid number: ${str.trim()}`);
                }
                return num;
            });
            
            if (values.length === 0) {
                alert('Please enter at least one number');
                return;
            }
            
            if (values.length > 200) {
                alert('Maximum 200 numbers allowed');
                return;
            }
            
            // Check for negative numbers
            if (values.some(v => v < 0)) {
                alert('Please use only positive numbers');
                return;
            }
            
            // Clear current state
            this.sortedIndices.clear();
            this.comparingIndices.clear();
            this.pivotIndex = null;
            
            // Normalize values to fit canvas height
            const maxValue = Math.max(...values);
            const minValue = Math.min(...values);
            const range = maxValue - minValue;
            
            if (range === 0) {
                // All values are the same
                this.array = values.map(() => this.height / 2);
            } else {
                // Scale to canvas height (leave margin)
                this.array = values.map(v => {
                    const normalized = (v - minValue) / range;
                    return normalized * (this.height - 40) + 10;
                });
            }
            
            // Update array size to match input
            this.arraySize = values.length;
            this.elements.arraySize.value = this.arraySize;
            this.elements.arraySizeValue.textContent = this.arraySize;
            
            // Reset stats and redraw
            this.resetStats();
            this.draw();
            
            // Visual feedback
            this.elements.manualInput.style.borderColor = 'var(--accent-primary)';
            setTimeout(() => {
                this.elements.manualInput.style.borderColor = '';
            }, 500);
            
        } catch (error) {
            alert(`Error parsing input: ${error.message}`);
        }
    }

    /**
     * Reset statistics
     */
    resetStats() {
        this.stats = {
            comparisons: 0,
            swaps: 0,
            accesses: 0,
            startTime: 0
        };
        this.updateStatsDisplay();
    }

    /**
     * Update statistics display
     */
    updateStatsDisplay() {
        this.elements.comparisons.textContent = this.stats.comparisons;
        this.elements.swaps.textContent = this.stats.swaps;
        this.elements.accesses.textContent = this.stats.accesses;
        
        if (this.stats.startTime > 0) {
            const elapsed = Date.now() - this.stats.startTime;
            this.elements.timeElapsed.textContent = `${elapsed}ms`;
        } else {
            this.elements.timeElapsed.textContent = '0ms';
        }
    }

    /**
     * Start sorting with selected algorithm
     */
    async startSorting() {
        // Resume audio context on user interaction
        await audioController.resume();
        
        this.isSorting = true;
        this.sortedIndices.clear();
        this.resetStats();
        this.stats.startTime = Date.now();
        
        // Update UI
        this.elements.startBtn.disabled = true;
        this.elements.generateBtn.disabled = true;
        this.elements.setManualBtn.disabled = true;
        this.elements.manualInput.disabled = true;
        this.elements.algorithm.disabled = true;
        this.elements.arraySize.disabled = true;
        this.canvas.parentElement.classList.add('sorting');
        
        // Get selected algorithm
        const algorithm = this.elements.algorithm.value;
        
        // Create a copy of the array
        const arrCopy = [...this.array];
        
        try {
            // Execute algorithm
            switch (algorithm) {
                case 'quickSort':
                    await this.algorithms.quickSort(arrCopy);
                    break;
                case 'mergeSort':
                    await this.algorithms.mergeSort(arrCopy);
                    break;
                case 'heapSort':
                    await this.algorithms.heapSort(arrCopy);
                    break;
                case 'bubbleSort':
                    await this.algorithms.bubbleSort(arrCopy);
                    break;
                case 'selectionSort':
                    await this.algorithms.selectionSort(arrCopy);
                    break;
                case 'insertionSort':
                    await this.algorithms.insertionSort(arrCopy);
                    break;
            }
            
            // Mark all as sorted
            for (let i = 0; i < this.array.length; i++) {
                this.sortedIndices.add(i);
            }
            
            this.draw();
            
            // Play completion sound
            await audioController.playSortComplete();
            
        } finally {
            // Update final stats
            this.updateStatsDisplay();
            
            // Reset UI
            this.isSorting = false;
            this.elements.startBtn.disabled = false;
            this.elements.generateBtn.disabled = false;
            this.elements.setManualBtn.disabled = false;
            this.elements.manualInput.disabled = false;
            this.elements.algorithm.disabled = false;
            this.elements.arraySize.disabled = false;
            this.canvas.parentElement.classList.remove('sorting');
        }
    }

    /**
     * Sleep function for animation delay
     */
    sleep(ms = this.currentDelay) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Mark indices as being compared
     */
    async compare(i, j) {
        this.comparingIndices.clear();
        this.comparingIndices.add(i);
        this.comparingIndices.add(j);
        
        // Play audio
        const maxValue = Math.max(...this.array);
        await audioController.playComparison(this.array[i], this.array[j], maxValue);
        
        this.draw();
        await this.sleep();
        
        this.comparingIndices.clear();
    }

    /**
     * Swap two elements
     */
    async swap(arr, i, j) {
        const temp = arr[i];
        arr[i] = arr[j];
        arr[j] = temp;
        
        this.array[i] = arr[i];
        this.array[j] = arr[j];
        
        this.comparingIndices.clear();
        this.comparingIndices.add(i);
        this.comparingIndices.add(j);
        
        // Play audio
        const maxValue = Math.max(...this.array);
        await audioController.playNote(arr[i], maxValue);
        
        this.draw();
        await this.sleep();
        
        this.comparingIndices.clear();
    }

    /**
     * Update a single element
     */
    async updateSingle(index, value) {
        this.array[index] = value;
        
        // Play audio
        const maxValue = Math.max(...this.array);
        await audioController.playNote(value, maxValue, 0.03);
        
        this.draw();
        await this.sleep(this.currentDelay * 0.5);
    }

    /**
     * Mark an index as pivot
     */
    async markPivot(index) {
        this.pivotIndex = index;
        this.draw();
        await this.sleep(this.currentDelay * 0.3);
    }

    /**
     * Clear pivot marking
     */
    async clearPivot(index) {
        if (this.pivotIndex === index) {
            this.pivotIndex = null;
        }
        this.draw();
    }

    /**
     * Mark an index as sorted
     */
    async markSorted(index) {
        this.sortedIndices.add(index);
        this.draw();
        await this.sleep(this.currentDelay * 0.2);
    }

    /**
     * Draw the visualization
     */
    draw() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        if (this.array.length === 0) return;
        
        const barWidth = this.width / this.array.length;
        const maxHeight = this.height - 20;
        const maxValue = Math.max(...this.array);
        
        // Draw bars
        for (let i = 0; i < this.array.length; i++) {
            const x = i * barWidth;
            const height = (this.array[i] / maxValue) * maxHeight;
            const y = this.height - height;
            
            // Determine color based on state
            let gradient;
            
            if (this.pivotIndex === i) {
                // Pivot - red
                gradient = this.ctx.createLinearGradient(x, y, x, this.height);
                gradient.addColorStop(0, '#ff0055');
                gradient.addColorStop(1, '#cc0044');
            } else if (this.sortedIndices.has(i)) {
                // Sorted - green
                gradient = this.ctx.createLinearGradient(x, y, x, this.height);
                gradient.addColorStop(0, '#00ff9f');
                gradient.addColorStop(1, '#00cc66');
            } else if (this.comparingIndices.has(i)) {
                // Comparing - yellow/orange
                gradient = this.ctx.createLinearGradient(x, y, x, this.height);
                gradient.addColorStop(0, '#ffcc00');
                gradient.addColorStop(1, '#ff6600');
            } else {
                // Unsorted - blue
                gradient = this.ctx.createLinearGradient(x, y, x, this.height);
                gradient.addColorStop(0, '#00d4ff');
                gradient.addColorStop(1, '#0066ff');
            }
            
            // Draw bar
            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(x + 1, y, barWidth - 2, height);
            
            // Add subtle border for definition
            if (barWidth > 4) {
                this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
                this.ctx.lineWidth = 1;
                this.ctx.strokeRect(x + 1, y, barWidth - 2, height);
            }
        }
        
        // Update stats if sorting
        if (this.isSorting) {
            this.updateStatsDisplay();
        }
    }
}

// Initialize visualizer when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const visualizer = new SortingVisualizer();
});
