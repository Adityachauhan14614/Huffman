#include "HuffmanFileFormat.h"

#include "HuffmanError.h"

#include <array>
#include <fstream>
#include <limits>
#include <ostream>
#include <string>

namespace huff {

namespace {
constexpr std::array<char, 4> Magic{{'H', 'U', 'F', 'F'}};
constexpr uint64_t HeaderFixedSize = 4 + 1 + 8 + 8 + 2;
constexpr uint64_t SymbolEntrySize = 1 + 8;

void ensureStream(bool state, const std::string& message) {
    if (!state) {
        throw HuffmanError(message);
    }
}
} // namespace

void HuffmanFileFormat::writeHeader(std::ostream& output, const HuffmanFileHeader& header) {
    output.write(Magic.data(), static_cast<std::streamsize>(Magic.size()));
    output.put(static_cast<char>(CurrentVersion));
    writeUint64(output, header.originalSize);
    writeUint64(output, header.encodedBitCount);
    writeUint16(output, header.symbolCount);

    uint16_t written = 0;
    for (std::size_t i = 0; i < header.frequencies.size(); ++i) {
        if (header.frequencies[i] == 0) {
            continue;
        }
        output.put(static_cast<char>(static_cast<uint8_t>(i)));
        writeUint64(output, header.frequencies[i]);
        ++written;
    }

    if (written != header.symbolCount) {
        throw HuffmanError("Header symbol count does not match the frequency table.");
    }
    ensureStream(static_cast<bool>(output), "Failed while writing Huffman header.");
}

HuffmanFileHeader HuffmanFileFormat::readHeader(std::istream& input) {
    std::array<char, 4> magic{};
    input.read(magic.data(), static_cast<std::streamsize>(magic.size()));
    ensureStream(static_cast<bool>(input), "Invalid Huffman file: missing magic number.");

    if (magic != Magic) {
        throw HuffmanError("Invalid Huffman file: magic number mismatch.");
    }

    HuffmanFileHeader header;
    const int version = input.get();
    if (version == EOF) {
        throw HuffmanError("Invalid Huffman file: missing version.");
    }
    header.version = static_cast<uint8_t>(version);
    if (header.version != CurrentVersion) {
        throw HuffmanError("Unsupported Huffman file format version.");
    }

    header.originalSize = readUint64(input);
    header.encodedBitCount = readUint64(input);
    header.symbolCount = readUint16(input);

    if (header.symbolCount > 256) {
        throw HuffmanError("Invalid Huffman file: symbol count exceeds 256.");
    }
    if (header.originalSize == 0 && header.symbolCount != 0) {
        throw HuffmanError("Invalid Huffman file: empty files must not contain symbols.");
    }
    if (header.originalSize > 0 && header.symbolCount == 0) {
        throw HuffmanError("Invalid Huffman file: non-empty files require symbol metadata.");
    }

    uint64_t frequencySum = 0;
    for (uint16_t i = 0; i < header.symbolCount; ++i) {
        const int symbol = input.get();
        if (symbol == EOF) {
            throw HuffmanError("Invalid Huffman file: truncated frequency table.");
        }

        const uint8_t byte = static_cast<uint8_t>(symbol);
        const uint64_t frequency = readUint64(input);
        if (frequency == 0) {
            throw HuffmanError("Invalid Huffman file: symbol frequency cannot be zero.");
        }
        if (header.frequencies[byte] != 0) {
            throw HuffmanError("Invalid Huffman file: duplicate symbol metadata.");
        }
        if (std::numeric_limits<uint64_t>::max() - frequencySum < frequency) {
            throw HuffmanError("Invalid Huffman file: frequency sum overflow.");
        }
        header.frequencies[byte] = frequency;
        frequencySum += frequency;
    }

    if (frequencySum != header.originalSize) {
        throw HuffmanError("Invalid Huffman file: frequency table does not match original size.");
    }

    const auto pos = input.tellg();
    if (pos < 0) {
        throw HuffmanError("Invalid Huffman file: cannot determine payload offset.");
    }
    header.payloadOffset = static_cast<uint64_t>(pos);
    return header;
}

void HuffmanFileFormat::validatePayloadSize(const fs::path& file, const HuffmanFileHeader& header) {
    std::error_code ec;
    const auto totalSize = fs::file_size(file, ec);
    if (ec) {
        throw HuffmanError("Unable to read compressed file size: " + ec.message());
    }

    const uint64_t expectedHeaderSize = HeaderFixedSize + (static_cast<uint64_t>(header.symbolCount) * SymbolEntrySize);
    if (header.payloadOffset != expectedHeaderSize) {
        throw HuffmanError("Invalid Huffman file: malformed header size.");
    }

    const uint64_t expectedPayloadBytes = (header.encodedBitCount + 7U) / 8U;
    if (totalSize < header.payloadOffset) {
        throw HuffmanError("Invalid Huffman file: file is shorter than its header.");
    }
    const uint64_t actualPayloadBytes = totalSize - header.payloadOffset;
    if (actualPayloadBytes != expectedPayloadBytes) {
        throw HuffmanError("Compressed data is truncated or contains unexpected trailing bytes.");
    }
}

void HuffmanFileFormat::writeUint16(std::ostream& output, uint16_t value) {
    output.put(static_cast<char>(value & 0xFFU));
    output.put(static_cast<char>((value >> 8U) & 0xFFU));
}

void HuffmanFileFormat::writeUint64(std::ostream& output, uint64_t value) {
    for (int i = 0; i < 8; ++i) {
        output.put(static_cast<char>((value >> (8 * i)) & 0xFFU));
    }
}

uint16_t HuffmanFileFormat::readUint16(std::istream& input) {
    uint16_t value = 0;
    for (int i = 0; i < 2; ++i) {
        const int byte = input.get();
        if (byte == EOF) {
            throw HuffmanError("Invalid Huffman file: truncated integer field.");
        }
        value = static_cast<uint16_t>(value | (static_cast<uint16_t>(static_cast<uint8_t>(byte)) << (8 * i)));
    }
    return value;
}

uint64_t HuffmanFileFormat::readUint64(std::istream& input) {
    uint64_t value = 0;
    for (int i = 0; i < 8; ++i) {
        const int byte = input.get();
        if (byte == EOF) {
            throw HuffmanError("Invalid Huffman file: truncated integer field.");
        }
        value |= (static_cast<uint64_t>(static_cast<uint8_t>(byte)) << (8 * i));
    }
    return value;
}

} // namespace huff
