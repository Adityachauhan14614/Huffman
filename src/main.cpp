#include "Benchmark.h"
#include "CompressionStats.h"
#include "FileManager.h"
#include "HuffmanDecoder.h"
#include "HuffmanEncoder.h"
#include "HuffmanError.h"
#include "HuffmanFileFormat.h"
#include "HuffmanTree.h"
#include "Verification.h"

#include <algorithm>
#include <cctype>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <limits>
#include <sstream>
#include <string>
#include <vector>

namespace {

void printLine(char ch = '=') {
    std::cout << std::string(56, ch) << '\n';
}

void printCompressionReport(const huff::CompressionResult& result) {
    printLine();
    std::cout << "             COMPRESSION REPORT\n";
    printLine();
    std::cout << "Input File          : " << result.stats.inputFile.string() << '\n';
    std::cout << "Output File         : " << result.stats.outputFile.string() << '\n';
    std::cout << "Original Size       : " << huff::formatBytes(result.stats.originalSize) << '\n';
    std::cout << "Compressed Size     : " << huff::formatBytes(result.stats.compressedSize) << '\n';
    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Compression Ratio   : " << result.stats.compressionRatioPercent() << "%\n";
    std::cout << "Space Saved         : " << result.stats.spaceSavedPercent() << "%\n";
    std::cout << "Unique Symbols      : " << result.stats.uniqueSymbols << '\n';
    std::cout << "Huffman Tree Nodes  : " << result.stats.treeNodes << '\n';
    std::cout << "Encoded Bits        : " << result.stats.encodedBits << '\n';
    std::cout << "Algorithm           : Huffman Coding\n";
    std::cout << "Coding Strategy     : Variable-Length Prefix Coding\n";
    std::cout << "Header Note         : compressed size includes .huff metadata\n";
    printLine();
}

void printVerificationReport(const huff::VerificationResult& result) {
    printLine();
    std::cout << "             LOSSLESS VERIFICATION\n";
    printLine('-');
    std::cout << "Original Size       : " << result.originalSize << " bytes\n";
    std::cout << "Decompressed Size   : " << result.decompressedSize << " bytes\n";
    std::cout << "Bytes Compared      : " << result.bytesCompared << '\n';
    std::cout << "Result              : " << (result.passed ? "PASSED" : "FAILED") << '\n';
    if (result.mismatchPosition.has_value()) {
        std::cout << "Mismatch Position   : " << *result.mismatchPosition << '\n';
    }
    printLine();
}

void printBenchmarkReport(const huff::BenchmarkResult& result) {
    printLine();
    std::cout << "             PERFORMANCE BENCHMARK\n";
    printLine();
    std::cout << "File Size               : " << huff::formatBytes(result.stats.originalSize) << '\n';
    std::cout << std::fixed << std::setprecision(3);
    std::cout << "Frequency Analysis      : " << result.timings.frequencyMs << " ms\n";
    std::cout << "Tree Construction       : " << result.timings.treeMs << " ms\n";
    std::cout << "Code Generation         : " << result.timings.codeMs << " ms\n";
    std::cout << "Compression Encoding    : " << result.timings.encodingMs << " ms\n";
    std::cout << "Decompression           : " << result.timings.decompressionMs << " ms\n";
    std::cout << "Total Compression       : " << result.timings.totalCompressionMs << " ms\n";
    std::cout << "Total Decompression     : " << result.timings.totalDecompressionMs << " ms\n";
    std::cout << "Compression Throughput  : " << result.compressionThroughputMBps << " MB/s\n";
    std::cout << "Decompression Throughput: " << result.decompressionThroughputMBps << " MB/s\n";
    std::cout << "Verification            : " << (result.verification.passed ? "PASSED" : "FAILED") << '\n';
    printLine();
}

void printCompressedStats(const huff::fs::path& file) {
    std::ifstream input(file, std::ios::binary);
    if (!input) {
        throw huff::HuffmanError("Unable to open compressed file: " + file.string());
    }

    const auto header = huff::HuffmanFileFormat::readHeader(input);
    huff::HuffmanFileFormat::validatePayloadSize(file, header);
    huff::HuffmanTree tree;
    tree.build(header.frequencies);

    printLine();
    std::cout << "             HUFFMAN FILE STATISTICS\n";
    printLine();
    std::cout << "File                 : " << file.string() << '\n';
    std::cout << "Format Version       : " << static_cast<int>(header.version) << '\n';
    std::cout << "Original Size        : " << huff::formatBytes(header.originalSize) << '\n';
    std::cout << "Container Size       : " << huff::formatBytes(huff::FileManager::fileSize(file)) << '\n';
    std::cout << "Encoded Bit Count    : " << header.encodedBitCount << '\n';
    std::cout << "Symbol Count         : " << header.symbolCount << '\n';
    std::cout << "Huffman Tree Nodes   : " << tree.nodeCount() << '\n';
    std::cout << "Payload Offset       : " << header.payloadOffset << " bytes\n";
    printLine();
}

std::string prompt(const std::string& label) {
    std::cout << label;
    std::string value;
    std::getline(std::cin, value);
    return value;
}

void about() {
    printLine();
    std::cout << "          HUFFMAN FILE COMPRESSION TOOL\n";
    printLine();
    std::cout << "A C++17 lossless compression project using Huffman Coding,\n";
    std::cout << "a greedy min-heap tree construction algorithm, packed bit I/O,\n";
    std::cout << "a custom .huff binary container, verification, tests, and\n";
    std::cout << "performance benchmarking.\n";
    printLine();
}

int runMenu() {
    huff::HuffmanEncoder encoder;
    huff::HuffmanDecoder decoder;
    huff::Benchmark benchmark;

    while (true) {
        printLine();
        std::cout << "          HUFFMAN FILE COMPRESSION TOOL\n";
        printLine();
        std::cout << "1. Compress File\n";
        std::cout << "2. Decompress File\n";
        std::cout << "3. Verify Compressed File\n";
        std::cout << "4. Compression Statistics\n";
        std::cout << "5. Benchmark\n";
        std::cout << "6. About Project\n";
        std::cout << "7. Exit\n";
        printLine();
        std::cout << "Enter your choice: ";

        int choice = 0;
        if (!(std::cin >> choice)) {
            std::cin.clear();
            std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
            std::cout << "Invalid choice. Please enter a number from 1 to 7.\n";
            continue;
        }
        std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');

        try {
            if (choice == 1) {
                const auto input = prompt("Input file: ");
                const auto output = prompt("Output .huff file: ");
                const auto result = encoder.compress(input, output);
                printCompressionReport(result);
            } else if (choice == 2) {
                const auto input = prompt("Input .huff file: ");
                const auto output = prompt("Output decompressed file: ");
                const auto result = decoder.decompress(input, output);
                std::cout << "Decompressed " << result.decompressedSize << " bytes successfully.\n";
            } else if (choice == 3) {
                const auto original = prompt("Original file: ");
                const auto compressed = prompt("Compressed .huff file: ");
                printVerificationReport(huff::Verification::verifyCompressedFile(original, compressed));
            } else if (choice == 4) {
                const auto input = prompt("Input .huff file: ");
                printCompressedStats(input);
            } else if (choice == 5) {
                const auto input = prompt("Input file: ");
                printBenchmarkReport(benchmark.run(input));
            } else if (choice == 6) {
                about();
            } else if (choice == 7) {
                return 0;
            } else {
                std::cout << "Invalid choice. Please enter a number from 1 to 7.\n";
            }
        } catch (const std::exception& ex) {
            std::cerr << "Error: " << ex.what() << '\n';
        }
    }
}

void printUsage() {
    std::cout << "Usage:\n";
    std::cout << "  huffman                         Start interactive menu\n";
    std::cout << "  huffman compress <in> <out.huff>\n";
    std::cout << "  huffman decompress <in.huff> <out>\n";
    std::cout << "  huffman verify <original> <in.huff>\n";
    std::cout << "  huffman stats <in.huff>\n";
    std::cout << "  huffman benchmark <in>\n";
    std::cout << "  huffman inspect-json <in>\n";
    std::cout << "  huffman compress-json <in> <out.huff>\n";
    std::cout << "  huffman decompress-json <in.huff> <out>\n";
    std::cout << "  huffman verify-json <original> <in.huff>\n";
    std::cout << "  huffman benchmark-json <in>\n";
    std::cout << "  huffman stats-json <in.huff>\n";
}

std::string jsonEscape(const std::string& value) {
    std::ostringstream out;
    for (unsigned char ch : value) {
        switch (ch) {
            case '"': out << "\\\""; break;
            case '\\': out << "\\\\"; break;
            case '\b': out << "\\b"; break;
            case '\f': out << "\\f"; break;
            case '\n': out << "\\n"; break;
            case '\r': out << "\\r"; break;
            case '\t': out << "\\t"; break;
            default:
                if (ch < 0x20) {
                    out << "\\u" << std::hex << std::setw(4) << std::setfill('0') << static_cast<int>(ch)
                        << std::dec << std::setfill(' ');
                } else {
                    out << static_cast<char>(ch);
                }
        }
    }
    return out.str();
}

std::string quote(const std::string& value) {
    return "\"" + jsonEscape(value) + "\"";
}

std::string byteLabel(uint8_t byte) {
    if (byte >= 32 && byte <= 126 && byte != '"' && byte != '\\') {
        return std::string(1, static_cast<char>(byte));
    }
    std::ostringstream out;
    out << "0x" << std::uppercase << std::hex << std::setw(2) << std::setfill('0') << static_cast<int>(byte);
    return out.str();
}

std::string bitsToString(const huff::HuffmanCode& code) {
    std::string result;
    result.reserve(code.bits.size());
    for (uint8_t bit : code.bits) {
        result.push_back(bit == 0 ? '0' : '1');
    }
    return result;
}

void writeTimingsJson(std::ostream& out, const huff::StageTimings& timings) {
    out << "\"timings\":{";
    out << "\"frequencyMs\":" << timings.frequencyMs << ',';
    out << "\"treeMs\":" << timings.treeMs << ',';
    out << "\"codeMs\":" << timings.codeMs << ',';
    out << "\"encodingMs\":" << timings.encodingMs << ',';
    out << "\"decompressionMs\":" << timings.decompressionMs << ',';
    out << "\"totalCompressionMs\":" << timings.totalCompressionMs << ',';
    out << "\"totalDecompressionMs\":" << timings.totalDecompressionMs;
    out << '}';
}

void writeCompressionStatsJson(std::ostream& out, const huff::CompressionStats& stats) {
    out << "\"inputFile\":" << quote(stats.inputFile.string()) << ',';
    out << "\"outputFile\":" << quote(stats.outputFile.string()) << ',';
    out << "\"originalSize\":" << stats.originalSize << ',';
    out << "\"compressedSize\":" << stats.compressedSize << ',';
    out << "\"compressionRatio\":" << stats.compressionRatioPercent() << ',';
    out << "\"spaceSaved\":" << stats.spaceSavedPercent() << ',';
    out << "\"uniqueSymbols\":" << stats.uniqueSymbols << ',';
    out << "\"treeNodes\":" << stats.treeNodes << ',';
    out << "\"encodedBits\":" << stats.encodedBits;
}

void writeNodeJson(std::ostream& out, const huff::HuffmanNodePtr& node, const std::string& code, int& nextId) {
    if (!node) {
        out << "null";
        return;
    }

    const int id = nextId++;
    out << '{';
    out << "\"id\":" << id << ',';
    out << "\"frequency\":" << node->frequency << ',';
    out << "\"leaf\":" << (node->isLeaf() ? "true" : "false") << ',';
    if (node->isLeaf()) {
        out << "\"byte\":" << static_cast<int>(node->byte) << ',';
        out << "\"label\":" << quote(byteLabel(node->byte)) << ',';
        out << "\"code\":" << quote(code.empty() ? "0" : code) << ',';
    } else {
        out << "\"label\":" << quote(std::to_string(node->frequency)) << ',';
        out << "\"code\":" << quote(code) << ',';
    }
    out << "\"children\":[";
    if (node->left) {
        writeNodeJson(out, node->left, code + "0", nextId);
        out << ',';
        writeNodeJson(out, node->right, code + "1", nextId);
    }
    out << "]}";
}

struct QueueItem {
    std::string label;
    uint64_t frequency = 0;
};

void writeQueueItemsJson(std::ostream& out, const std::vector<QueueItem>& queue, std::size_t limit) {
    out << '[';
    const std::size_t count = std::min(limit, queue.size());
    for (std::size_t i = 0; i < count; ++i) {
        if (i > 0) {
            out << ',';
        }
        out << "{\"label\":" << quote(queue[i].label) << ",\"frequency\":" << queue[i].frequency << '}';
    }
    out << ']';
}

void writeStepsJson(std::ostream& out, const huff::FrequencyTable& frequencies) {
    std::vector<QueueItem> queue;
    for (std::size_t i = 0; i < frequencies.size(); ++i) {
        if (frequencies[i] > 0) {
            queue.push_back({byteLabel(static_cast<uint8_t>(i)), frequencies[i]});
        }
    }

    out << '[';
    int step = 1;
    bool firstStep = true;
    while (queue.size() > 1) {
        std::sort(queue.begin(), queue.end(), [](const QueueItem& lhs, const QueueItem& rhs) {
            if (lhs.frequency != rhs.frequency) {
                return lhs.frequency < rhs.frequency;
            }
            return lhs.label < rhs.label;
        });

        const auto left = queue[0];
        const auto right = queue[1];
        if (!firstStep) {
            out << ',';
        }
        firstStep = false;
        out << "{\"step\":" << step++ << ',';
        out << "\"action\":\"Pick two minimum-frequency nodes and merge them\",";
        out << "\"beforeCount\":" << queue.size() << ',';
        out << "\"before\":";
        writeQueueItemsJson(out, queue, 24);
        out << ",\"picked\":[";
        out << "{\"label\":" << quote(left.label) << ",\"frequency\":" << left.frequency << "},";
        out << "{\"label\":" << quote(right.label) << ",\"frequency\":" << right.frequency << "}],";
        queue.erase(queue.begin(), queue.begin() + 2);
        std::string mergedLabel = left.label + "+" + right.label;
        if (mergedLabel.size() > 28) {
            mergedLabel = mergedLabel.substr(0, 25) + "...";
        }
        queue.push_back({mergedLabel, left.frequency + right.frequency});
        std::sort(queue.begin(), queue.end(), [](const QueueItem& lhs, const QueueItem& rhs) {
            if (lhs.frequency != rhs.frequency) {
                return lhs.frequency < rhs.frequency;
            }
            return lhs.label < rhs.label;
        });
        out << "\"merged\":{\"label\":" << quote(mergedLabel) << ",\"frequency\":" << (left.frequency + right.frequency) << "},";
        out << "\"afterCount\":" << queue.size() << ',';
        out << "\"after\":";
        writeQueueItemsJson(out, queue, 24);
        out << '}';
    }
    out << ']';
}

void writeFrequencyJson(std::ostream& out, const huff::FrequencyTable& frequencies, const huff::CodeTable& codes) {
    out << "\"frequencies\":[";
    bool first = true;
    for (std::size_t i = 0; i < frequencies.size(); ++i) {
        if (frequencies[i] == 0) {
            continue;
        }
        if (!first) {
            out << ',';
        }
        first = false;
        out << "{\"byte\":" << i << ',';
        out << "\"label\":" << quote(byteLabel(static_cast<uint8_t>(i))) << ',';
        out << "\"frequency\":" << frequencies[i] << ',';
        out << "\"code\":" << quote(bitsToString(codes[i])) << ',';
        out << "\"codeLength\":" << codes[i].bits.size() << '}';
    }
    out << "],";

    std::vector<std::pair<std::size_t, uint64_t>> top;
    for (std::size_t i = 0; i < frequencies.size(); ++i) {
        if (frequencies[i] > 0) {
            top.push_back({i, frequencies[i]});
        }
    }
    std::sort(top.begin(), top.end(), [](const auto& lhs, const auto& rhs) {
        if (lhs.second != rhs.second) {
            return lhs.second > rhs.second;
        }
        return lhs.first < rhs.first;
    });
    out << "\"topBytes\":[";
    for (std::size_t i = 0; i < std::min<std::size_t>(top.size(), 12); ++i) {
        if (i > 0) {
            out << ',';
        }
        out << "{\"byte\":" << top[i].first << ',';
        out << "\"label\":" << quote(byteLabel(static_cast<uint8_t>(top[i].first))) << ',';
        out << "\"frequency\":" << top[i].second << '}';
    }
    out << "],";

    std::vector<uint64_t> lengths(257, 0);
    for (std::size_t i = 0; i < frequencies.size(); ++i) {
        if (frequencies[i] > 0) {
            const auto length = codes[i].bits.size();
            if (length < lengths.size()) {
                ++lengths[length];
            }
        }
    }
    out << "\"codeLengthDistribution\":[";
    first = true;
    for (std::size_t i = 0; i < lengths.size(); ++i) {
        if (lengths[i] == 0) {
            continue;
        }
        if (!first) {
            out << ',';
        }
        first = false;
        out << "{\"length\":" << i << ",\"count\":" << lengths[i] << '}';
    }
    out << ']';
}

int writeJsonError(const std::exception& ex) {
    std::cout << "{\"ok\":false,\"error\":" << quote(ex.what()) << "}\n";
    return 1;
}

int inspectJson(const huff::fs::path& inputFile) {
    try {
        uint64_t originalSize = 0;
        const auto frequencies = huff::FileManager::analyzeFrequencies(inputFile, &originalSize);
        huff::HuffmanTree tree;
        tree.build(frequencies);
        const auto codes = tree.generateCodes();
        const auto encodedBits = huff::calculateEncodedBitCount(frequencies, codes);
        int nextId = 1;

        std::cout << std::setprecision(12);
        std::cout << "{\"ok\":true,";
        std::cout << "\"file\":" << quote(inputFile.string()) << ',';
        std::cout << "\"fileName\":" << quote(inputFile.string()) << ',';
        std::cout << "\"originalSize\":" << originalSize << ',';
        std::cout << "\"uniqueSymbols\":" << tree.uniqueSymbolCount() << ',';
        std::cout << "\"treeNodes\":" << tree.nodeCount() << ',';
        std::cout << "\"encodedBits\":" << encodedBits << ',';
        writeFrequencyJson(std::cout, frequencies, codes);
        std::cout << ",\"tree\":";
        writeNodeJson(std::cout, tree.root(), "", nextId);
        std::cout << ",\"steps\":";
        writeStepsJson(std::cout, frequencies);
        std::cout << "}\n";
        return 0;
    } catch (const std::exception& ex) {
        return writeJsonError(ex);
    }
}

int compressJson(const huff::fs::path& inputFile, const huff::fs::path& outputFile) {
    try {
        huff::HuffmanEncoder encoder;
        const auto result = encoder.compress(inputFile, outputFile);
        std::cout << std::setprecision(12);
        std::cout << "{\"ok\":true,";
        writeCompressionStatsJson(std::cout, result.stats);
        std::cout << ',';
        writeTimingsJson(std::cout, result.timings);
        std::cout << "}\n";
        return 0;
    } catch (const std::exception& ex) {
        return writeJsonError(ex);
    }
}

int decompressJson(const huff::fs::path& inputFile, const huff::fs::path& outputFile) {
    try {
        huff::HuffmanDecoder decoder;
        const auto result = decoder.decompress(inputFile, outputFile);
        std::cout << std::setprecision(12);
        std::cout << "{\"ok\":true,";
        std::cout << "\"inputFile\":" << quote(inputFile.string()) << ',';
        std::cout << "\"outputFile\":" << quote(outputFile.string()) << ',';
        std::cout << "\"originalSize\":" << result.originalSize << ',';
        std::cout << "\"decompressedSize\":" << result.decompressedSize << ',';
        writeTimingsJson(std::cout, result.timings);
        std::cout << "}\n";
        return 0;
    } catch (const std::exception& ex) {
        return writeJsonError(ex);
    }
}

int verifyJson(const huff::fs::path& original, const huff::fs::path& compressed) {
    try {
        const auto result = huff::Verification::verifyCompressedFile(original, compressed);
        std::cout << "{\"ok\":true,";
        std::cout << "\"passed\":" << (result.passed ? "true" : "false") << ',';
        std::cout << "\"originalSize\":" << result.originalSize << ',';
        std::cout << "\"decompressedSize\":" << result.decompressedSize << ',';
        std::cout << "\"bytesCompared\":" << result.bytesCompared;
        if (result.mismatchPosition.has_value()) {
            std::cout << ",\"mismatchPosition\":" << *result.mismatchPosition;
        }
        std::cout << "}\n";
        return result.passed ? 0 : 2;
    } catch (const std::exception& ex) {
        return writeJsonError(ex);
    }
}

int benchmarkJson(const huff::fs::path& inputFile) {
    try {
        huff::Benchmark benchmark;
        const auto result = benchmark.run(inputFile);
        std::cout << std::setprecision(12);
        std::cout << "{\"ok\":true,";
        writeCompressionStatsJson(std::cout, result.stats);
        std::cout << ',';
        writeTimingsJson(std::cout, result.timings);
        std::cout << ",\"compressionThroughputMBps\":" << result.compressionThroughputMBps << ',';
        std::cout << "\"decompressionThroughputMBps\":" << result.decompressionThroughputMBps << ',';
        std::cout << "\"verificationPassed\":" << (result.verification.passed ? "true" : "false");
        std::cout << "}\n";
        return result.verification.passed ? 0 : 2;
    } catch (const std::exception& ex) {
        return writeJsonError(ex);
    }
}

int statsJson(const huff::fs::path& file) {
    try {
        std::ifstream input(file, std::ios::binary);
        if (!input) {
            throw huff::HuffmanError("Unable to open compressed file: " + file.string());
        }
        const auto header = huff::HuffmanFileFormat::readHeader(input);
        huff::HuffmanFileFormat::validatePayloadSize(file, header);
        huff::HuffmanTree tree;
        tree.build(header.frequencies);
        std::cout << "{\"ok\":true,";
        std::cout << "\"file\":" << quote(file.string()) << ',';
        std::cout << "\"version\":" << static_cast<int>(header.version) << ',';
        std::cout << "\"originalSize\":" << header.originalSize << ',';
        std::cout << "\"compressedSize\":" << huff::FileManager::fileSize(file) << ',';
        std::cout << "\"encodedBitCount\":" << header.encodedBitCount << ',';
        std::cout << "\"symbolCount\":" << header.symbolCount << ',';
        std::cout << "\"treeNodes\":" << tree.nodeCount() << ',';
        std::cout << "\"payloadOffset\":" << header.payloadOffset;
        std::cout << "}\n";
        return 0;
    } catch (const std::exception& ex) {
        return writeJsonError(ex);
    }
}

} // namespace

int main(int argc, char* argv[]) {
    try {
        if (argc == 1) {
            return runMenu();
        }

        const std::string command = argv[1];
        if (command == "compress" && argc == 4) {
            huff::HuffmanEncoder encoder;
            printCompressionReport(encoder.compress(argv[2], argv[3]));
            return 0;
        }
        if (command == "decompress" && argc == 4) {
            huff::HuffmanDecoder decoder;
            const auto result = decoder.decompress(argv[2], argv[3]);
            std::cout << "Decompressed " << result.decompressedSize << " bytes successfully.\n";
            return 0;
        }
        if (command == "verify" && argc == 4) {
            printVerificationReport(huff::Verification::verifyCompressedFile(argv[2], argv[3]));
            return 0;
        }
        if (command == "stats" && argc == 3) {
            printCompressedStats(argv[2]);
            return 0;
        }
        if (command == "benchmark" && argc == 3) {
            huff::Benchmark benchmark;
            printBenchmarkReport(benchmark.run(argv[2]));
            return 0;
        }
        if (command == "inspect-json" && argc == 3) {
            return inspectJson(argv[2]);
        }
        if (command == "compress-json" && argc == 4) {
            return compressJson(argv[2], argv[3]);
        }
        if (command == "decompress-json" && argc == 4) {
            return decompressJson(argv[2], argv[3]);
        }
        if (command == "verify-json" && argc == 4) {
            return verifyJson(argv[2], argv[3]);
        }
        if (command == "benchmark-json" && argc == 3) {
            return benchmarkJson(argv[2]);
        }
        if (command == "stats-json" && argc == 3) {
            return statsJson(argv[2]);
        }

        printUsage();
        return 1;
    } catch (const std::exception& ex) {
        std::cerr << "Error: " << ex.what() << '\n';
        return 1;
    }
}
