# Huffman Algorithm

Huffman Coding is a greedy, lossless compression algorithm. It assigns shorter
bit codes to frequent byte values and longer bit codes to rare byte values.

This project treats the input as bytes, not text characters. The alphabet
therefore contains up to 256 symbols.

Workflow:

1. Count the frequency of each byte.
2. Insert all non-zero frequencies into a min-priority queue.
3. Repeatedly remove the two lowest-frequency nodes.
4. Join them under a new parent node whose frequency is their sum.
5. Insert the parent back into the heap.
6. Traverse the final tree to assign `0` to left edges and `1` to right edges.
7. Encode the file by writing the corresponding packed bits.

The single-symbol case is handled deterministically by assigning that one byte
the code `0`.
