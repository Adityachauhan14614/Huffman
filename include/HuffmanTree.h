#pragma once

#include "HuffmanNode.h"

#include <array>
#include <cstddef>
#include <cstdint>
#include <vector>

namespace huff {

struct HuffmanCode {
    std::vector<uint8_t> bits;
};

using FrequencyTable = std::array<uint64_t, 256>;
using CodeTable = std::array<HuffmanCode, 256>;

class HuffmanTree {
public:
    void build(const FrequencyTable& frequencies);

    const HuffmanNodePtr& root() const noexcept;
    CodeTable generateCodes() const;
    std::size_t uniqueSymbolCount() const noexcept;
    std::size_t nodeCount() const noexcept;

private:
    void generateCodesRecursive(const HuffmanNodePtr& node,
                                std::vector<uint8_t>& current,
                                CodeTable& codes) const;

    HuffmanNodePtr root_;
    std::size_t uniqueSymbols_ = 0;
    std::size_t nodeCount_ = 0;
};

uint64_t calculateEncodedBitCount(const FrequencyTable& frequencies, const CodeTable& codes);

} // namespace huff
