#pragma once

#include <cstdint>
#include <iosfwd>

namespace huff {

class BitWriter {
public:
    explicit BitWriter(std::ostream& output);
    ~BitWriter();

    void writeBit(uint8_t bit);
    void writeBits(const uint8_t* bits, std::size_t count);
    void flush();
    uint64_t bitsWritten() const noexcept;

private:
    std::ostream& output_;
    uint8_t buffer_ = 0;
    uint8_t bitCount_ = 0;
    uint64_t totalBits_ = 0;
    bool flushed_ = false;
};

} // namespace huff
