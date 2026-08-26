# Complexity Analysis

Let `n` be the number of input bytes and `k` be the number of unique byte
values. Because this implementation works on bytes, `k <= 256`.

| Stage | Time Complexity | Space Complexity |
| --- | --- | --- |
| Frequency calculation | `O(n)` | `O(1)` for 256 counters |
| Heap initialization | `O(k log k)` | `O(k)` |
| Huffman tree construction | `O(k log k)` | `O(k)` |
| Code generation | `O(k * h)` worst case | `O(k * h)` for stored codes |
| Encoding | `O(n)` table lookups plus bit writes | `O(1)` streaming buffer |
| Decoding | `O(number of encoded bits)` | `O(k)` tree |

For byte-oriented Huffman coding, `k` is bounded by 256, so the dominant cost
for normal files is reading and writing the input data.
