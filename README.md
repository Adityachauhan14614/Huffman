# Huffman Studio — Lossless File Compression & Algorithm Visualization

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/Adityachauhan14614/Huffman)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/Platform-Linux%20%7C%20Windows%20%7C%20Docker-brightgreen.svg)]()

An industry-level lossless data compression laboratory and interactive visualization suite. Built with a high-performance **C++17** Huffman engine underneath and a modern, responsive **React + TypeScript** web application interface.

Designed for B.Tech CSE coursework evaluations, viva defense presentations, technical interviews, and algorithmic data structures benchmarking.

---

## 🌟 Key Highlights

- **Pure C++17 Core Engine**: Built from scratch using standard C++17 library primitives without third-party compression dependencies (Base64, zlib, gzip, etc.).
- **Greedy Algorithm & Min-Heap**: Deterministic $O(k \log k)$ binary tree construction using an array-based min-priority queue.
- **True Packed Bitstream I/O**: Bit-level buffered reader and writer that packs variable-length prefix codes directly into binary bytes.
- **Custom `.huff` Binary Format**: Robust binary container with magic identifier (`HUFF`), format version, 64-bit size headers, bit count indicators, and embedded frequency tables for standalone decompression.
- **Interactive Binary Tree Visualizer**: Smooth zoomable, pannable, search-enabled SVG tree renderer displaying ASCII / Hex symbols, frequency occurrences, and binary codes on leaf nodes and edge bits (`0` / `1`).
- **Step-by-Step Greedy Merge Animation**: Dynamic visual replay showing priority queue states before and after extraction, paired with play/pause/speed controls for college viva demonstrations.
- **Shannon Entropy & Statistical Analytics**: Empirical byte distribution charts, code length histograms, and theoretical Shannon entropy calculations ($H(X) \le L < H(X) + 1$).
- **Microsecond Benchmarking**: High-resolution `std::chrono` timing breakdown (frequency counting, tree construction, code generation, bitstream encoding, decoding) and real-time MB/s throughput.
- **Byte-by-Byte Lossless Verification**: Comprehensive verification suite ensuring zero bit discrepancies and preventing padding leakage.
- **College Demo Mode**: Guided 10-step evaluator tour designed for 3–5 minute viva presentations.
- **Modern Developer UI**: Dark-first studio theme with light-mode toggle, responsive sidebar, and local operation history persistence.

---

## 📐 System Architecture

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│                           UI / FRONTEND LAYER                               │
│       React 18  •  TypeScript  •  Vite  •  Tailwind CSS  •  Recharts       │
│  [Dashboard] [Compress] [Decompress] [Tree View] [Animation] [Analytics]   │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ HTTP / JSON API Bridge
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          API / SERVICE BRIDGE                               │
│              Express.js Server  •  Child Process JSON Dispatcher             │
│        Endpoints: /api/inspect  /api/compress  /api/decompress  ...         │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ CLI JSON Subcommands
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         HUFFMAN C++17 CORE ENGINE                           │
│  ┌─────────────────────────┐  ┌─────────────────────────┐  ┌─────────────┐  │
│  │   Frequency Analysis    │  │    Min-Heap Priority    │  │   Huffman   │  │
│  │     O(n) Byte Scan      │  │      Queue (MinHeap)    │  │ Binary Tree │  │
│  └────────────┬────────────┘  └────────────┬────────────┘  └──────┬──────┘  │
│               │                            │                      │         │
│               ▼                            ▼                      ▼         │
│  ┌─────────────────────────┐  ┌─────────────────────────┐  ┌─────────────┐  │
│  │   BitWriter / Reader    │  │    Huffman File Format  │  │ Encoder /   │  │
│  │   Packed Bitstream I/O  │  │     .huff Container     │  │ Decoder     │  │
│  └─────────────────────────┘  └─────────────────────────┘  └─────────────┘  │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ File I/O
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                             FILE SYSTEM STORAGE                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 📁 Repository Structure

```text
.
├── CMakeLists.txt              # Standard CMake build configuration
├── package.json                # Root NPM scripts and server dependencies
├── README.md                   # Complete project documentation
├── include/                    # C++ Header declarations
│   ├── Benchmark.h             # Performance benchmarking and timing definitions
│   ├── BitReader.h             # Bit-level packed input reader
│   ├── BitWriter.h             # Bit-level packed output writer
│   ├── Compat.h                # Cross-platform filesystem / optional shims
│   ├── CompressionStats.h      # Compression metrics data structures
│   ├── FileManager.h           # Safe file I/O & byte inspection
│   ├── HuffmanDecoder.h        # Decompression pipeline
│   ├── HuffmanEncoder.h        # Compression pipeline
│   ├── HuffmanError.h          # Custom exception classes
│   ├── HuffmanFileFormat.h     # .huff binary format serialization & validator
│   ├── HuffmanNode.h           # Binary tree node struct
│   ├── HuffmanTree.h           # Tree construction and prefix code generator
│   ├── MinHeap.h               # Custom min-priority queue
│   └── Verification.h          # Byte-by-byte file comparator
├── src/                        # C++ Implementation source files
│   ├── Benchmark.cpp
│   ├── BitReader.cpp
│   ├── BitWriter.cpp
│   ├── CompressionStats.cpp
│   ├── FileManager.cpp
│   ├── HuffmanDecoder.cpp
│   ├── HuffmanEncoder.cpp
│   ├── HuffmanFileFormat.cpp
│   ├── HuffmanTree.cpp
│   ├── MinHeap.cpp
│   ├── Verification.cpp
│   └── main.cpp                # CLI entry point (interactive & JSON subcommands)
├── server/                     # Node.js Express API Bridge
│   └── index.js                # REST API bridge to C++ binary
├── frontend/                   # React + TypeScript Web Application
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── src/
│       ├── App.tsx             # Root application orchestrator
│       ├── components/         # Modular UI views (Dashboard, Compress, Tree, etc.)
│       ├── services/api.ts     # Frontend API client and math formatters
│       └── types/huffman.ts    # Type definitions
├── samples/                    # Test corpus files (sample, repeated, binary)
├── tests/                      # Automated C++ test suite
│   ├── CMakeLists.txt
│   └── test_suite.cpp
└── docs/                       # Detailed algorithm, format, and complexity docs
```

---

## ⚙️ Custom `.huff` Binary Format Specification

All integers are stored in little-endian format:

| Field Name | Size | Type | Description |
| :--- | :---: | :--- | :--- |
| **Magic Identifier** | 4 bytes | ASCII | Fixed magic bytes `HUFF` (`0x48 0x55 0x46 0x46`) |
| **Version** | 1 byte | uint8_t | File format version (currently `1`) |
| **Original File Size** | 8 bytes | uint64_t | Uncompressed source file byte length |
| **Encoded Bit Count** | 8 bytes | uint64_t | Total valid payload bits (prevents trailing EOF padding corruption) |
| **Symbol Count** | 2 bytes | uint16_t | Number of unique symbols ($k$) stored in frequency table (0 to 256) |
| **Frequency Entries** | $9 \times k$ bytes | Array | Pairs of `[1 byte symbol, 8 byte uint64 frequency]` |
| **Bitstream Payload** | Variable | Packed Bits | Packed Huffman prefix codes stream (MSB-first) |

---

## 📊 Algorithmic Complexity

| Pipeline Stage | Time Complexity | Space Complexity | Description |
| :--- | :---: | :---: | :--- |
| **Frequency Analysis** | $O(n)$ | $O(1)$ | Single linear scan counting occurrences across byte alphabet ($256$). |
| **Min-Heap Construction** | $O(k \log k)$ | $O(k)$ | Successive insertion and extraction of the 2 smallest trees. |
| **Code Generation** | $O(k \cdot h)$ | $O(k)$ | Recursive traversal assigning `0` (left) and `1` (right); $h \le 256$. |
| **Bitstream Encoding** | $O(n)$ | $O(1)$ | $O(1)$ table lookup per byte + bitstream buffer flushes. |
| **Bitstream Decoding** | $O(\text{bits})$ | $O(k)$ | Bit-by-bit descent through reconstructed tree from root to leaf. |

---

## 🚀 Quick Start Guide

### Prerequisites
- C++17 Compiler (`g++`, `clang++`, or `MSVC`)
- Node.js (v18+) and NPM

### 1. Build the C++ Engine & Run Tests

```bash
# Compile C++ backend binary
npm run build:cpp

# Run all 8 automated C++ unit test suites
npm run test:cpp
```

### 2. Build Frontend & Launch Studio Server

```bash
# Install frontend dependencies and build production assets
npm run frontend:build

# Launch the unified Huffman Studio server
npm start
```

Open your browser at:
👉 **`http://localhost:3001`**

---

## 🖥️ Command Line Interface (CLI)

The underlying C++ engine can also be executed directly from your terminal:

```bash
# Interactive Menu
./build/huffman.exe

# Scriptable Subcommands
./build/huffman.exe compress samples/sample.txt sample.huff
./build/huffman.exe decompress sample.huff sample_restored.txt
./build/huffman.exe verify samples/sample.txt sample.huff
./build/huffman.exe stats sample.huff
./build/huffman.exe benchmark samples/repeated.txt

# Structured JSON Subcommands (used by API bridge)
./build/huffman.exe inspect-json samples/sample.txt
./build/huffman.exe compress-json samples/sample.txt sample.huff
./build/huffman.exe decompress-json sample.huff sample_restored.txt
./build/huffman.exe verify-json samples/sample.txt sample.huff
./build/huffman.exe benchmark-json samples/repeated.txt
./build/huffman.exe stats-json sample.huff
```

---

## 🧪 Test Suite Verification

The C++ unit test suite (`tests/test_suite.cpp`) executes 8 automated test fixtures:
1. **Frequency Counting**: Validates accurate accumulation over byte distributions.
2. **Min-Heap Priority Queue**: Asserts strictly ordered extraction of least-frequent nodes.
3. **Tree & Deterministic Code Generation**: Asserts prefix-free properties and optimal weighted paths.
4. **Single-Symbol Edge Cases**: Handles deterministic code assignment for single repeated characters.
5. **Bit-Level Packed I/O**: Verifies MSB-first packing and accurate bitstream alignment across byte boundaries.
6. **Container Header Serialization**: Validates header write/read roundtrips and metadata parsing.
7. **Comprehensive Round-Trip Tests**:
   - `hello.txt` (natural language text)
   - `repeated.txt` (highly repetitive data)
   - `empty.bin` (zero-byte empty file)
   - `single.bin` (uniform single-byte repetition)
   - `two_symbols.bin` (binary alphabet)
   - `all_256.bin` (complete 0–255 byte spectrum)
   - `random.bin` (pseudorandom uniformly distributed binary data)
8. **Malicious & Corrupted File Rejection**: Asserts safe rejection of invalid magic headers, truncated frequency tables, and truncated payload bits without crashing.

---

## 🎓 College Viva & Interview Talking Points

1. **Why is Huffman Coding mathematically optimal?**
   Huffman coding generates the optimal prefix code with the minimum average weighted path length for an integer-length alphabet.
2. **What happens if a file has an empty or uniform frequency?**
   Empty files are serialized safely with 0 symbols and 0 payload bytes. Single-symbol files are handled deterministically by assigning a 1-bit code `0`.
3. **Why does a compressed file sometimes appear larger for tiny files?**
   The `.huff` format encapsulates a self-contained header and frequency table (typically 30–300 bytes) so that decompression never requires external dictionaries. For tiny files (e.g., 50 bytes), this metadata overhead exceeds the bit savings.
4. **What is Shannon Entropy?**
   Claude Shannon established that the entropy $H(X) = -\sum p_i \log_2 p_i$ is the theoretical lower bound of compression. Huffman Coding achieves average length $L$ where $H(X) \le L < H(X) + 1$.

---

---

## 🚀 1-Click Free Cloud Deployment

Deploy Huffman Studio to the cloud in under 60 seconds with zero setup:

### Option 1: Render.com (1-Click Deploy)
[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/Adityachauhan14614/Huffman)

1. Click the **Deploy to Render** button above (or create a new Web Service pointing to `https://github.com/Adityachauhan14614/Huffman`).
2. Render will automatically detect the [`render.yaml`](file:///c:/Users/arc95/OneDrive/Desktop/Huffman/render.yaml) & [`Dockerfile`](file:///c:/Users/arc95/OneDrive/Desktop/Huffman/Dockerfile) configuration and launch your live service.

### Option 2: Railway.app
1. Go to [Railway](https://railway.app/) and click **New Project** ➔ **Deploy from GitHub Repo**.
2. Select `Adityachauhan14614/Huffman`.
3. Railway builds the container and provides a free public HTTPS domain.

### Option 3: Docker & Cloud VPS
```bash
# Clone and run everywhere
git clone https://github.com/Adityachauhan14614/Huffman.git
cd Huffman
docker compose up --build -d
```

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

