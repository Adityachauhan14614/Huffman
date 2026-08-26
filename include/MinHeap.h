#pragma once

#include "HuffmanNode.h"

#include <cstddef>
#include <vector>

namespace huff {

class MinHeap {
public:
    void push(HuffmanNodePtr node);
    HuffmanNodePtr pop();
    const HuffmanNodePtr& top() const;
    bool empty() const noexcept;
    std::size_t size() const noexcept;

private:
    static bool lessNode(const HuffmanNodePtr& lhs, const HuffmanNodePtr& rhs);
    void siftUp(std::size_t index);
    void siftDown(std::size_t index);

    std::vector<HuffmanNodePtr> data_;
};

} // namespace huff
