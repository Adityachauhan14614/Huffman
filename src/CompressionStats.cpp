#include "CompressionStats.h"

#include <iomanip>
#include <sstream>

namespace huff {

double CompressionStats::compressionRatioPercent() const noexcept {
    if (originalSize == 0) {
        return compressedSize == 0 ? 0.0 : 100.0;
    }
    return (static_cast<double>(compressedSize) / static_cast<double>(originalSize)) * 100.0;
}

double CompressionStats::spaceSavedPercent() const noexcept {
    if (originalSize == 0) {
        return compressedSize == 0 ? 0.0 : -100.0;
    }
    return (1.0 - (static_cast<double>(compressedSize) / static_cast<double>(originalSize))) * 100.0;
}

std::string formatBytes(uint64_t bytes) {
    constexpr const char* units[] = {"bytes", "KB", "MB", "GB", "TB"};
    double value = static_cast<double>(bytes);
    std::size_t unit = 0;
    while (value >= 1024.0 && unit < 4) {
        value /= 1024.0;
        ++unit;
    }

    std::ostringstream out;
    if (unit == 0) {
        out << bytes << ' ' << units[unit];
    } else {
        out << std::fixed << std::setprecision(2) << value << ' ' << units[unit];
    }
    return out.str();
}

} // namespace huff
