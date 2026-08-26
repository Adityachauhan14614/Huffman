#include "BitReader.h"
#include "BitWriter.h"
#include "FileManager.h"
#include "HuffmanDecoder.h"
#include "HuffmanEncoder.h"
#include "HuffmanError.h"
#include "HuffmanFileFormat.h"
#include "HuffmanTree.h"
#include "MinHeap.h"
#include "Verification.h"

#include <fstream>
#include <iostream>
#include <random>
#include <sstream>
#include <stdexcept>
#include <string>
#include <vector>

namespace {

#define ASSERT_TRUE(expr)                                                                            \
    do {                                                                                             \
        if (!(expr)) {                                                                               \
            throw std::runtime_error(std::string("Assertion failed: ") + #expr);                     \
        }                                                                                            \
    } while (false)

#define ASSERT_EQ(lhs, rhs)                                                                          \
    do {                                                                                             \
        const auto lhsValue = (lhs);                                                                 \
        const auto rhsValue = (rhs);                                                                 \
        if (!(lhsValue == rhsValue)) {                                                               \
            std::ostringstream message;                                                              \
            message << "Assertion failed: " << #lhs << " == " << #rhs;                              \
            throw std::runtime_error(message.str());                                                  \
        }                                                                                            \
    } while (false)

template <typename Fn>
void assertThrows(Fn&& fn) {
    bool thrown = false;
    try {
        fn();
    } catch (const std::exception&) {
        thrown = true;
    }
    ASSERT_TRUE(thrown);
}

huff::fs::path testRoot() {
    const auto root = huff::fs::temp_directory_path() / "huffman_cpp_tests";
    huff::fs::create_directories(root);
    return root;
}

huff::fs::path pathFor(const std::string& name) {
    return testRoot() / name;
}

void writeBytes(const huff::fs::path& file, const std::vector<uint8_t>& data) {
    huff::FileManager::writeAllBytes(file, data);
}

std::vector<uint8_t> bytesFromString(const std::string& text) {
    return std::vector<uint8_t>(text.begin(), text.end());
}

void roundTrip(const std::string& name, const std::vector<uint8_t>& data) {
    const auto original = pathFor(name + ".input");
    const auto compressed = pathFor(name + ".huff");
    const auto decompressed = pathFor(name + ".out");

    writeBytes(original, data);
    huff::HuffmanEncoder encoder;
    huff::HuffmanDecoder decoder;
    const auto compression = encoder.compress(original, compressed);
    const auto decompression = decoder.decompress(compressed, decompressed);
    const auto verification = huff::Verification::compareFiles(original, decompressed);

    ASSERT_EQ(compression.stats.originalSize, data.size());
    ASSERT_EQ(decompression.decompressedSize, data.size());
    ASSERT_TRUE(verification.passed);
}

void testFrequencyCounting() {
    const auto file = pathFor("frequency.bin");
    writeBytes(file, {0, 0, 1, 2, 2, 2, 255});
    uint64_t size = 0;
    const auto frequencies = huff::FileManager::analyzeFrequencies(file, &size);
    ASSERT_EQ(size, 7U);
    ASSERT_EQ(frequencies[0], 2U);
    ASSERT_EQ(frequencies[1], 1U);
    ASSERT_EQ(frequencies[2], 3U);
    ASSERT_EQ(frequencies[255], 1U);
}

void testMinHeap() {
    huff::MinHeap heap;
    heap.push(std::make_shared<huff::HuffmanNode>(static_cast<uint8_t>('C'), 3, 0));
    heap.push(std::make_shared<huff::HuffmanNode>(static_cast<uint8_t>('A'), 1, 1));
    heap.push(std::make_shared<huff::HuffmanNode>(static_cast<uint8_t>('B'), 2, 2));
    ASSERT_EQ(heap.pop()->byte, static_cast<uint8_t>('A'));
    ASSERT_EQ(heap.pop()->byte, static_cast<uint8_t>('B'));
    ASSERT_EQ(heap.pop()->byte, static_cast<uint8_t>('C'));
    ASSERT_TRUE(heap.empty());
}

void testTreeAndCodes() {
    huff::FrequencyTable frequencies{};
    frequencies['A'] = 10;
    frequencies['B'] = 4;
    frequencies['C'] = 2;
    frequencies['D'] = 1;

    huff::HuffmanTree tree;
    tree.build(frequencies);
    const auto codes = tree.generateCodes();
    ASSERT_EQ(tree.uniqueSymbolCount(), 4U);
    ASSERT_EQ(tree.nodeCount(), 7U);
    ASSERT_TRUE(!codes['A'].bits.empty());
    ASSERT_TRUE(codes['A'].bits.size() <= codes['D'].bits.size());
}

void testSingleSymbolCode() {
    huff::FrequencyTable frequencies{};
    frequencies['X'] = 42;
    huff::HuffmanTree tree;
    tree.build(frequencies);
    const auto codes = tree.generateCodes();
    ASSERT_EQ(codes['X'].bits.size(), 1U);
    ASSERT_EQ(codes['X'].bits[0], 0U);
}

void testBitIO() {
    std::stringstream stream(std::ios::in | std::ios::out | std::ios::binary);
    {
        huff::BitWriter writer(stream);
        const uint8_t bits[] = {1, 0, 1, 1, 0, 0, 1, 0, 1};
        writer.writeBits(bits, 9);
        writer.flush();
        ASSERT_EQ(writer.bitsWritten(), 9U);
    }

    stream.seekg(0);
    huff::BitReader reader(stream);
    const uint8_t expected[] = {1, 0, 1, 1, 0, 0, 1, 0, 1};
    for (uint8_t bit : expected) {
        const auto actual = reader.readBit();
        ASSERT_TRUE(actual.has_value());
        ASSERT_EQ(*actual, bit);
    }
}

void testFileFormatHeader() {
    huff::FrequencyTable frequencies{};
    frequencies[0] = 2;
    frequencies[255] = 5;

    huff::HuffmanFileHeader header;
    header.originalSize = 7;
    header.encodedBitCount = 7;
    header.symbolCount = 2;
    header.frequencies = frequencies;

    std::stringstream stream(std::ios::in | std::ios::out | std::ios::binary);
    huff::HuffmanFileFormat::writeHeader(stream, header);
    stream.seekg(0);
    const auto parsed = huff::HuffmanFileFormat::readHeader(stream);
    ASSERT_EQ(parsed.originalSize, 7U);
    ASSERT_EQ(parsed.symbolCount, 2U);
    ASSERT_EQ(parsed.frequencies[0], 2U);
    ASSERT_EQ(parsed.frequencies[255], 5U);
}

void testRoundTrips() {
    roundTrip("hello", bytesFromString("Hello World!\nThis is a Huffman compression test.\n"));
    roundTrip("repeated", bytesFromString("AAAAAAAABBBBBBBBCCCCCCCCCCCCCCCCCCCC"));
    roundTrip("empty", {});
    roundTrip("single", bytesFromString("AAAAAAAAAAAAAAAAAAAAAAAA"));
    roundTrip("two_symbols", bytesFromString("ABABABABABABABABABABABAB"));
    roundTrip("spaces_newlines", bytesFromString("hello world\nhello world\n"));

    std::vector<uint8_t> allBytes;
    for (int i = 0; i < 256; ++i) {
        allBytes.push_back(static_cast<uint8_t>(i));
    }
    roundTrip("all_256", allBytes);

    std::mt19937 rng(12345);
    std::uniform_int_distribution<int> distribution(0, 255);
    std::vector<uint8_t> randomData(4096);
    for (auto& byte : randomData) {
        byte = static_cast<uint8_t>(distribution(rng));
    }
    roundTrip("random", randomData);
}

void testCorruptAndTruncatedFiles() {
    const auto original = pathFor("corrupt.input");
    const auto compressed = pathFor("corrupt.huff");
    const auto corrupt = pathFor("corrupt_bad.huff");
    const auto truncated = pathFor("corrupt_truncated.huff");
    const auto output = pathFor("corrupt.out");

    writeBytes(original, bytesFromString("This file will be corrupted after compression."));
    huff::HuffmanEncoder encoder;
    encoder.compress(original, compressed);

    auto bytes = huff::FileManager::readAllBytes(compressed);
    ASSERT_TRUE(!bytes.empty());
    bytes[0] = static_cast<uint8_t>('X');
    writeBytes(corrupt, bytes);

    bytes = huff::FileManager::readAllBytes(compressed);
    ASSERT_TRUE(bytes.size() > 5);
    bytes.pop_back();
    writeBytes(truncated, bytes);

    huff::HuffmanDecoder decoder;
    assertThrows([&]() { decoder.decompress(corrupt, output); });
    assertThrows([&]() { decoder.decompress(truncated, output); });
}

} // namespace

int main() {
    try {
        huff::fs::remove_all(testRoot());
        huff::fs::create_directories(testRoot());

        testFrequencyCounting();
        testMinHeap();
        testTreeAndCodes();
        testSingleSymbolCode();
        testBitIO();
        testFileFormatHeader();
        testRoundTrips();
        testCorruptAndTruncatedFiles();

        std::cout << "All Huffman tests passed.\n";
        return 0;
    } catch (const std::exception& ex) {
        std::cerr << "Test failure: " << ex.what() << '\n';
        return 1;
    }
}
