#pragma once

#include "Compat.h"

#include <cstdint>

namespace huff {

struct VerificationResult {
    bool passed = false;
    uint64_t originalSize = 0;
    uint64_t decompressedSize = 0;
    uint64_t bytesCompared = 0;
    Optional<uint64_t> mismatchPosition;
};

class Verification {
public:
    static VerificationResult compareFiles(const fs::path& original,
                                           const fs::path& decompressed);

    static VerificationResult verifyCompressedFile(const fs::path& original,
                                                   const fs::path& compressed);
};

} // namespace huff
