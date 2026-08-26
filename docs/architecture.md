# Architecture

The project separates algorithmic logic from user interaction.

Core modules:

- `MinHeap`: educational min-priority queue abstraction used to construct the tree.
- `HuffmanTree`: owns tree construction and code generation.
- `BitWriter` and `BitReader`: perform packed bit-level I/O.
- `HuffmanFileFormat`: serializes and validates the custom `.huff` container.
- `HuffmanEncoder`: streams input data into compressed output.
- `HuffmanDecoder`: validates metadata and reconstructs original bytes.
- `Verification`: compares files byte-for-byte.
- `Benchmark`: measures real compression and decompression timing.

The CLI in `src/main.cpp` is intentionally thin. It calls the core library and
prints reports; no compression algorithm logic lives in the menu layer.
