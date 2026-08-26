#pragma once

#include "HuffmanTree.h"
#include "Compat.h"

#include <cstdint>
#include <vector>

namespace huff {

class FileManager {
public:
    static FrequencyTable analyzeFrequencies(const fs::path& inputFile, uint64_t* totalSize = nullptr);
    static uint64_t fileSize(const fs::path& file);
    static void ensureReadableFile(const fs::path& file);
    static std::vector<uint8_t> readAllBytes(const fs::path& file);
    static void writeAllBytes(const fs::path& file, const std::vector<uint8_t>& data);
};

} // namespace huff
