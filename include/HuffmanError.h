#pragma once

#include <stdexcept>
#include <string>

namespace huff {

class HuffmanError : public std::runtime_error {
public:
    explicit HuffmanError(const std::string& message) : std::runtime_error(message) {}
};

} // namespace huff
