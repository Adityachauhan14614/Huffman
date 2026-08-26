#include "Benchmark.h"

#include "HuffmanDecoder.h"
#include "HuffmanEncoder.h"

#include <chrono>

namespace huff {

namespace {
double throughput(uint64_t bytes, double milliseconds) {
    if (milliseconds <= 0.0) {
        return 0.0;
    }
    const double mib = static_cast<double>(bytes) / (1024.0 * 1024.0);
    return mib / (milliseconds / 1000.0);
}
} // namespace

BenchmarkResult Benchmark::run(const fs::path& inputFile) const {
    const auto tempBase = fs::temp_directory_path() /
                          ("huffman_benchmark_" + std::to_string(
                              std::chrono::steady_clock::now().time_since_epoch().count()));
    const auto compressed = tempBase.string() + ".huff";
    const auto decompressed = tempBase.string() + ".decompressed";

    HuffmanEncoder encoder;
    HuffmanDecoder decoder;

    BenchmarkResult result;
    auto compression = encoder.compress(inputFile, compressed);
    auto decompression = decoder.decompress(compressed, decompressed);

    result.stats = compression.stats;
    result.timings = compression.timings;
    result.timings.decompressionMs = decompression.timings.decompressionMs;
    result.timings.totalDecompressionMs = decompression.timings.totalDecompressionMs;
    result.verification = Verification::compareFiles(inputFile, decompressed);
    result.compressionThroughputMBps = throughput(compression.stats.originalSize,
                                                  compression.timings.totalCompressionMs);
    result.decompressionThroughputMBps = throughput(compression.stats.originalSize,
                                                    decompression.timings.totalDecompressionMs);

    std::error_code ec;
    fs::remove(compressed, ec);
    fs::remove(decompressed, ec);

    return result;
}

} // namespace huff
