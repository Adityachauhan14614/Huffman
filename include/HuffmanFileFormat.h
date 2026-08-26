#pragma once

#include "HuffmanTree.h"
#include "Compat.h"

#include <cstdint>
#include <iosfwd>

namespace huff {

struct HuffmanFileHeader {
    uint8_t version = 1;
    uint64_t originalSize = 0;
    uint64_t encodedBitCount = 0;
    uint16_t symbolCount = 0;
    FrequencyTable frequencies{};
    uint64_t payloadOffset = 0;
};

class HuffmanFileFormat {
public:
    static constexpr uint8_t CurrentVersion = 1;

    static void writeHeader(std::ostream& output, const HuffmanFileHeader& header);
    static HuffmanFileHeader readHeader(std::istream& input);
    static void validatePayloadSize(const fs::path& file, const HuffmanFileHeader& header);

private:
    static void writeUint16(std::ostream& output, uint16_t value);
    static void writeUint64(std::ostream& output, uint64_t value);
    static uint16_t readUint16(std::istream& input);
    static uint64_t readUint64(std::istream& input);
};

} // namespace huff
