#pragma once

#include <cstdint>
#include <memory>

namespace huff {

struct HuffmanNode;
using HuffmanNodePtr = std::shared_ptr<HuffmanNode>;

struct HuffmanNode {
    uint8_t byte = 0;
    uint64_t frequency = 0;
    uint64_t order = 0;
    HuffmanNodePtr left;
    HuffmanNodePtr right;

    HuffmanNode(uint8_t value, uint64_t count, uint64_t insertionOrder)
        : byte(value), frequency(count), order(insertionOrder) {}

    HuffmanNode(HuffmanNodePtr lhs, HuffmanNodePtr rhs, uint64_t insertionOrder)
        : byte(0),
          frequency((lhs ? lhs->frequency : 0) + (rhs ? rhs->frequency : 0)),
          order(insertionOrder),
          left(std::move(lhs)),
          right(std::move(rhs)) {}

    bool isLeaf() const {
        return !left && !right;
    }
};

} // namespace huff
