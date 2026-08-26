#include "BitReader.h"

#include <istream>

namespace huff {

BitReader::BitReader(std::istream& input) : input_(input) {}

Optional<uint8_t> BitReader::readBit() {
    if (bitsRemaining_ == 0) {
        const int next = input_.get();
        if (next == EOF) {
            return Optional<uint8_t>();
        }
        buffer_ = static_cast<uint8_t>(next);
        bitsRemaining_ = 8;
    }

    const uint8_t bit = static_cast<uint8_t>((buffer_ >> 7) & 1U);
    buffer_ = static_cast<uint8_t>(buffer_ << 1);
    --bitsRemaining_;
    ++totalBits_;
    return bit;
}

uint64_t BitReader::bitsRead() const noexcept {
    return totalBits_;
}

} // namespace huff
