#include "HuffmanEncoder.h"

#include "BitWriter.h"
#include "FileManager.h"
#include "HuffmanError.h"
#include "HuffmanFileFormat.h"

#include <chrono>
#include <fstream>

namespace huff {

namespace {
using Clock = std::chrono::steady_clock;

double msSince(const Clock::time_point& start, const Clock::time_point& end) {
    return std::chrono::duration<double, std::milli>(end - start).count();
}

uint16_t countSymbols(const FrequencyTable& frequencies) {
    uint16_t count = 0;
    for (uint64_t frequency : frequencies) {
        if (frequency > 0) {
            ++count;
        }
    }
    return count;
}
} // namespace

CompressionResult HuffmanEncoder::compress(const fs::path& inputFile,
                                           const fs::path& outputFile) const {
    CompressionResult result;
    result.stats.inputFile = inputFile;
    result.stats.outputFile = outputFile;

    const auto totalStart = Clock::now();

    uint64_t originalSize = 0;
    const auto frequencyStart = Clock::now();
    const FrequencyTable frequencies = FileManager::analyzeFrequencies(inputFile, &originalSize);
    const auto frequencyEnd = Clock::now();
    result.timings.frequencyMs = msSince(frequencyStart, frequencyEnd);

    const auto treeStart = Clock::now();
    HuffmanTree tree;
    tree.build(frequencies);
    const auto treeEnd = Clock::now();
    result.timings.treeMs = msSince(treeStart, treeEnd);

    const auto codeStart = Clock::now();
    const CodeTable codes = tree.generateCodes();
    const uint64_t encodedBits = calculateEncodedBitCount(frequencies, codes);
    const auto codeEnd = Clock::now();
    result.timings.codeMs = msSince(codeStart, codeEnd);

    const auto encodingStart = Clock::now();
    std::ofstream output(outputFile, std::ios::binary);
    if (!output) {
        throw HuffmanError("Output file cannot be created: " + outputFile.string());
    }

    HuffmanFileHeader header;
    header.originalSize = originalSize;
    header.encodedBitCount = encodedBits;
    header.symbolCount = countSymbols(frequencies);
    header.frequencies = frequencies;
    HuffmanFileFormat::writeHeader(output, header);

    if (originalSize > 0) {
        std::ifstream input(inputFile, std::ios::binary);
        if (!input) {
            throw HuffmanError("Unable to reopen input file for encoding: " + inputFile.string());
        }

        BitWriter writer(output);
        char buffer[64 * 1024];
        while (input) {
            input.read(buffer, sizeof(buffer));
            const std::streamsize bytesRead = input.gcount();
            for (std::streamsize i = 0; i < bytesRead; ++i) {
                const auto byte = static_cast<uint8_t>(buffer[i]);
                const auto& bits = codes[byte].bits;
                writer.writeBits(bits.data(), bits.size());
            }
        }
        if (!input.eof()) {
            throw HuffmanError("Failed while reading input during encoding: " + inputFile.string());
        }
        writer.flush();
        if (writer.bitsWritten() != encodedBits) {
            throw HuffmanError("Internal error: encoded bit count mismatch.");
        }
    }

    output.flush();
    if (!output) {
        throw HuffmanError("Failed while finalizing compressed file: " + outputFile.string());
    }
    output.close();
    const auto encodingEnd = Clock::now();
    result.timings.encodingMs = msSince(encodingStart, encodingEnd);

    const auto totalEnd = Clock::now();
    result.timings.totalCompressionMs = msSince(totalStart, totalEnd);

    result.stats.originalSize = originalSize;
    result.stats.compressedSize = FileManager::fileSize(outputFile);
    result.stats.encodedBits = encodedBits;
    result.stats.uniqueSymbols = tree.uniqueSymbolCount();
    result.stats.treeNodes = tree.nodeCount();

    return result;
}

} // namespace huff
