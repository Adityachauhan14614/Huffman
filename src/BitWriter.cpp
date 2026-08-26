#include "BitWriter.h"

#include "HuffmanError.h"

#include <ostream>

namespace huff {

BitWriter::BitWriter(std::ostream& output) : output_(output) {}

BitWriter::~BitWriter() {
    try {
        flush();
    } catch (...) {
    }
}

void BitWriter::writeBit(uint8_t bit) {
    if (bit != 0 && bit != 1) {
        throw HuffmanError("BitWriter received a value other than 0 or 1.");
    }

    buffer_ = static_cast<uint8_t>((buffer_ << 1) | bit);
    ++bitCount_;
    ++totalBits_;
    flushed_ = false;

    if (bitCount_ == 8) {
        output_.put(static_cast<char>(buffer_));
        if (!output_) {
            throw HuffmanError("Failed while writing compressed bitstream.");
        }
        buffer_ = 0;
        bitCount_ = 0;
    }
}

void BitWriter::writeBits(const uint8_t* bits, std::size_t count) {
    for (std::size_t i = 0; i < count; ++i) {
        writeBit(bits[i]);
    }
}

void BitWriter::flush() {
    if (flushed_) {
        return;
    }
    if (bitCount_ > 0) {
        buffer_ = static_cast<uint8_t>(buffer_ << (8 - bitCount_));
        output_.put(static_cast<char>(buffer_));
        if (!output_) {
            throw HuffmanError("Failed while flushing compressed bitstream.");
        }
        buffer_ = 0;
        bitCount_ = 0;
    }
    output_.flush();
    if (!output_) {
        throw HuffmanError("Failed while flushing output stream.");
    }
    flushed_ = true;
}

uint64_t BitWriter::bitsWritten() const noexcept {
    return totalBits_;
}

} // namespace huff
