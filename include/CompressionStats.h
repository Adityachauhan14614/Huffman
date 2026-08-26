#pragma once

#include "Compat.h"

#include <cstdint>
#include <string>

namespace huff {

struct StageTimings {
    double frequencyMs = 0.0;
    double treeMs = 0.0;
    double codeMs = 0.0;
    double encodingMs = 0.0;
    double decompressionMs = 0.0;
    double totalCompressionMs = 0.0;
    double totalDecompressionMs = 0.0;
};

struct CompressionStats {
    fs::path inputFile;
    fs::path outputFile;
    uint64_t originalSize = 0;
    uint64_t compressedSize = 0;
    uint64_t encodedBits = 0;
    std::size_t uniqueSymbols = 0;
    std::size_t treeNodes = 0;

    double compressionRatioPercent() const noexcept;
    double spaceSavedPercent() const noexcept;
};

std::string formatBytes(uint64_t bytes);

} // namespace huff
