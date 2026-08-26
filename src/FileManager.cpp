#include "FileManager.h"

#include "HuffmanError.h"

#include <fstream>
#include <limits>

namespace huff {

FrequencyTable FileManager::analyzeFrequencies(const fs::path& inputFile, uint64_t* totalSize) {
    ensureReadableFile(inputFile);
    std::ifstream input(inputFile, std::ios::binary);
    if (!input) {
        throw HuffmanError("Unable to open input file: " + inputFile.string());
    }

    FrequencyTable frequencies{};
    uint64_t count = 0;
    char buffer[64 * 1024];

    while (input) {
        input.read(buffer, sizeof(buffer));
        const std::streamsize bytesRead = input.gcount();
        for (std::streamsize i = 0; i < bytesRead; ++i) {
            const auto byte = static_cast<uint8_t>(buffer[i]);
            if (frequencies[byte] == std::numeric_limits<uint64_t>::max()) {
                throw HuffmanError("Frequency counter overflow.");
            }
            ++frequencies[byte];
        }
        if (std::numeric_limits<uint64_t>::max() - count < static_cast<uint64_t>(bytesRead)) {
            throw HuffmanError("File size counter overflow.");
        }
        count += static_cast<uint64_t>(bytesRead);
    }

    if (!input.eof()) {
        throw HuffmanError("Failed while reading input file: " + inputFile.string());
    }

    if (totalSize) {
        *totalSize = count;
    }
    return frequencies;
}

uint64_t FileManager::fileSize(const fs::path& file) {
    std::error_code ec;
    const auto size = fs::file_size(file, ec);
    if (ec) {
        throw HuffmanError("Unable to read file size for " + file.string() + ": " + ec.message());
    }
    return static_cast<uint64_t>(size);
}

void FileManager::ensureReadableFile(const fs::path& file) {
    std::error_code ec;
    if (!fs::exists(file, ec) || ec) {
        throw HuffmanError("Input file does not exist: " + file.string());
    }
    if (!fs::is_regular_file(file, ec) || ec) {
        throw HuffmanError("Input path is not a regular file: " + file.string());
    }
}

std::vector<uint8_t> FileManager::readAllBytes(const fs::path& file) {
    ensureReadableFile(file);
    std::ifstream input(file, std::ios::binary);
    if (!input) {
        throw HuffmanError("Unable to open file for reading: " + file.string());
    }
    return std::vector<uint8_t>((std::istreambuf_iterator<char>(input)), std::istreambuf_iterator<char>());
}

void FileManager::writeAllBytes(const fs::path& file, const std::vector<uint8_t>& data) {
    std::ofstream output(file, std::ios::binary);
    if (!output) {
        throw HuffmanError("Unable to create output file: " + file.string());
    }
    output.write(reinterpret_cast<const char*>(data.data()), static_cast<std::streamsize>(data.size()));
    if (!output) {
        throw HuffmanError("Failed while writing file: " + file.string());
    }
}

} // namespace huff
