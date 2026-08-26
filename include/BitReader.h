#pragma once

#include "Compat.h"

#include <cstdint>
#include <iosfwd>

namespace huff {

class BitReader {
public:
    explicit BitReader(std::istream& input);

    Optional<uint8_t> readBit();
    uint64_t bitsRead() const noexcept;

private:
    std::istream& input_;
    uint8_t buffer_ = 0;
    uint8_t bitsRemaining_ = 0;
    uint64_t totalBits_ = 0;
};

} // namespace huff
