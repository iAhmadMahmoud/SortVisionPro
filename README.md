# SortVision Pro

SortVision Pro is an interactive sorting algorithm visualizer built with ASP.NET Core, HTML, CSS, and JavaScript. It helps users explore and compare sorting algorithms via animated visuals, performance statistics, and custom input.

## 🚀 Project Overview

- **Static web UI** using `sorting-visualizer.html`, `style.css`, and `visualizer.js`
- **Sorting algorithms** implemented in `algorithms.js`
- **Audio feedback** provided by `audio.js`
- **ASP.NET Core Web Application** serves the static visualization files with a lightweight server in `Program.cs`

## ✨ Features

- Visual support for:
  - Quick Sort
  - Merge Sort
  - Heap Sort
  - Bubble Sort
  - Selection Sort
  - Insertion Sort
- Adjustable array size and animation speed
- Manual array input support
- Live sorting metrics: comparisons, swaps, accesses, and elapsed time
- Responsive canvas-based visualization
- CORS enabled for local testing and easy static hosting

## 📁 Repository Structure

- `sorting-visualizer.html` — main visualizer interface
- `style.css` — layout and visual styling
- `visualizer.js` — rendering logic and user interaction
- `algorithms.js` — sorting algorithm implementations and animation steps
- `audio.js` — sound effects for visualization events
- `Program.cs` — ASP.NET Core entry point serving the static app
- `SortVisionPro.csproj` — .NET project configuration

## 💻 Getting Started

### Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/en-us/download/dotnet/8.0)
- Any modern browser

### Run locally

1. Open a terminal in the project folder.
2. Run the app:

```bash
cd "e:\.NET\Vibe Coding\SortVisionPro"
dotnet run
```

3. Open your browser at:

```text
http://localhost:5000
```

4. The app should load `sorting-visualizer.html` automatically.

## 🔧 Notes

- The app is served as a static front-end from the ASP.NET Core host.
- The root endpoint returns `sorting-visualizer.html`.
- The server includes a simple `/status` endpoint to verify the app is running.

## 📌 Recommendations

- Add a screenshot under `docs/` and update this README with a preview image.
- Add more algorithms such as Radix Sort or Shell Sort.
- Enable theme support or a dark mode option.

## 🧩 License

This project is licensed under the MIT License. See `LICENSE` for details.
