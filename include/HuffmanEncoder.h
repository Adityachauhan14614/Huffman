#pragma once

#include "CompressionStats.h"
#include "HuffmanTree.h"

namespace huff {

struct CompressionResult {
    CompressionStats stats;
    StageTimings timings;
};

class HuffmanEncoder {
public:
    CompressionResult compress(const fs::path& inputFile,
                               const fs::path& outputFile) const;
};

} // namespace huff
