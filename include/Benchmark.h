#pragma once

#include "CompressionStats.h"
#include "Verification.h"

namespace huff {

struct BenchmarkResult {
    CompressionStats stats;
    StageTimings timings;
    VerificationResult verification;
    double compressionThroughputMBps = 0.0;
    double decompressionThroughputMBps = 0.0;
};

class Benchmark {
public:
    BenchmarkResult run(const fs::path& inputFile) const;
};

} // namespace huff
