# Custom `.huff` File Format

All integer fields are little-endian. The payload is a packed bitstream written
most-significant bit first within each byte.

| Field | Size | Description |
| --- | ---: | --- |
| Magic | 4 bytes | ASCII `HUFF` |
| Version | 1 byte | Current version is `1` |
| Original size | 8 bytes | Exact uncompressed byte count |
| Encoded bit count | 8 bytes | Number of valid bits in the payload |
| Symbol count | 2 bytes | Number of non-zero frequency entries |
| Frequency entries | 9 bytes each | 1 byte symbol + 8 byte frequency |
| Payload | variable | Huffman encoded packed bits |

The frequency table is stored rather than a serialized tree. This keeps the
format simple, deterministic, and independently decompressible. During
decompression, the tree is rebuilt with the same deterministic min-heap tie
breaking used by compression.

Validation checks include the magic number, version, symbol count, duplicate
symbols, zero frequencies, frequency sum, expected encoded bit count, and exact
payload byte length.
