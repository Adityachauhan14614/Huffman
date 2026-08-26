#pragma once

#include "CompressionStats.h"

namespace huff {

struct DecompressionResult {
    uint64_t originalSize = 0;
    uint64_t decompressedSize = 0;
    StageTimings timings;
};

class HuffmanDecoder {
public:
    DecompressionResult decompress(const fs::path& inputFile,
                                   const fs::path& outputFile) const;
};

} // namespace huff
