#include "HuffmanDecoder.h"

#include "BitReader.h"
#include "FileManager.h"
#include "HuffmanError.h"
#include "HuffmanFileFormat.h"
#include "HuffmanTree.h"

#include <chrono>
#include <fstream>

namespace huff {

namespace {
using Clock = std::chrono::steady_clock;

double msSince(const Clock::time_point& start, const Clock::time_point& end) {
    return std::chrono::duration<double, std::milli>(end - start).count();
}
} // namespace

DecompressionResult HuffmanDecoder::decompress(const fs::path& inputFile,
                                               const fs::path& outputFile) const {
    DecompressionResult result;

    const auto totalStart = Clock::now();
    FileManager::ensureReadableFile(inputFile);
    std::ifstream input(inputFile, std::ios::binary);
    if (!input) {
        throw HuffmanError("Unable to open compressed file: " + inputFile.string());
    }

    const HuffmanFileHeader header = HuffmanFileFormat::readHeader(input);
    HuffmanFileFormat::validatePayloadSize(inputFile, header);

    HuffmanTree tree;
    tree.build(header.frequencies);
    const CodeTable codes = tree.generateCodes();
    const uint64_t expectedBits = calculateEncodedBitCount(header.frequencies, codes);
    if (expectedBits != header.encodedBitCount) {
        throw HuffmanError("Invalid Huffman file: encoded bit count does not match metadata.");
    }

    const auto decodeStart = Clock::now();
    std::ofstream output(outputFile, std::ios::binary);
    if (!output) {
        throw HuffmanError("Output file cannot be created: " + outputFile.string());
    }

    uint64_t bytesWritten = 0;
    if (header.originalSize > 0) {
        if (!tree.root()) {
            throw HuffmanError("Invalid Huffman file: missing Huffman tree.");
        }

        BitReader reader(input);
        if (tree.root()->isLeaf()) {
            for (uint64_t i = 0; i < header.encodedBitCount; ++i) {
                const auto bit = reader.readBit();
                if (!bit.has_value()) {
                    throw HuffmanError("Compressed data is truncated.");
                }
                if (*bit != 0) {
                    throw HuffmanError("Invalid Huffman file: single-symbol payload contains invalid bits.");
                }
            }
            for (uint64_t i = 0; i < header.originalSize; ++i) {
                output.put(static_cast<char>(tree.root()->byte));
                if (!output) {
                    throw HuffmanError("Failed while writing decompressed output.");
                }
            }
            bytesWritten = header.originalSize;
        } else {
            HuffmanNodePtr current = tree.root();
            for (uint64_t i = 0; i < header.encodedBitCount; ++i) {
                const auto bit = reader.readBit();
                if (!bit.has_value()) {
                    throw HuffmanError("Compressed data is truncated.");
                }
                current = (*bit == 0) ? current->left : current->right;
                if (!current) {
                    throw HuffmanError("Invalid Huffman file: encoded path leaves the Huffman tree.");
                }
                if (current->isLeaf()) {
                    output.put(static_cast<char>(current->byte));
                    if (!output) {
                        throw HuffmanError("Failed while writing decompressed output.");
                    }
                    ++bytesWritten;
                    current = tree.root();
                }
            }

            if (current != tree.root()) {
                throw HuffmanError("Invalid Huffman file: compressed payload ends in the middle of a code.");
            }
            if (bytesWritten != header.originalSize) {
                throw HuffmanError("Invalid Huffman file: decompressed size does not match header.");
            }
        }
    }

    output.flush();
    if (!output) {
        throw HuffmanError("Failed while finalizing decompressed file: " + outputFile.string());
    }
    const auto decodeEnd = Clock::now();
    const auto totalEnd = Clock::now();

    result.originalSize = header.originalSize;
    result.decompressedSize = bytesWritten;
    result.timings.decompressionMs = msSince(decodeStart, decodeEnd);
    result.timings.totalDecompressionMs = msSince(totalStart, totalEnd);
    return result;
}

} // namespace huff
