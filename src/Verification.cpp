#include "Verification.h"

#include "FileManager.h"
#include "HuffmanDecoder.h"

#include <cstdio>
#include <fstream>

namespace huff {

VerificationResult Verification::compareFiles(const fs::path& original,
                                              const fs::path& decompressed) {
    VerificationResult result;
    result.originalSize = FileManager::fileSize(original);
    result.decompressedSize = FileManager::fileSize(decompressed);

    std::ifstream lhs(original, std::ios::binary);
    std::ifstream rhs(decompressed, std::ios::binary);
    if (!lhs || !rhs) {
        result.passed = false;
        return result;
    }

    char leftBuffer[64 * 1024];
    char rightBuffer[64 * 1024];
    uint64_t offset = 0;

    while (lhs || rhs) {
        lhs.read(leftBuffer, sizeof(leftBuffer));
        rhs.read(rightBuffer, sizeof(rightBuffer));
        const std::streamsize leftCount = lhs.gcount();
        const std::streamsize rightCount = rhs.gcount();
        const std::streamsize common = leftCount < rightCount ? leftCount : rightCount;

        for (std::streamsize i = 0; i < common; ++i) {
            if (leftBuffer[i] != rightBuffer[i]) {
                result.bytesCompared = offset + static_cast<uint64_t>(i);
                result.mismatchPosition = result.bytesCompared;
                result.passed = false;
                return result;
            }
        }

        offset += static_cast<uint64_t>(common);
        if (leftCount != rightCount) {
            result.bytesCompared = offset;
            result.mismatchPosition = offset;
            result.passed = false;
            return result;
        }
    }

    result.bytesCompared = offset;
    result.passed = (result.originalSize == result.decompressedSize);
    if (!result.passed) {
        result.mismatchPosition = offset;
    }
    return result;
}

VerificationResult Verification::verifyCompressedFile(const fs::path& original,
                                                      const fs::path& compressed) {
    const auto tempFile = compressed.string() + ".verify.tmp";
    HuffmanDecoder decoder;
    decoder.decompress(compressed, tempFile);
    VerificationResult result = compareFiles(original, tempFile);
    std::error_code ec;
    fs::remove(tempFile, ec);
    return result;
}

} // namespace huff
