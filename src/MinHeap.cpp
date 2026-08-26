#include "MinHeap.h"

#include "HuffmanError.h"

#include <algorithm>

namespace huff {

void MinHeap::push(HuffmanNodePtr node) {
    if (!node) {
        throw HuffmanError("Cannot insert a null Huffman node into the min heap.");
    }
    data_.push_back(std::move(node));
    siftUp(data_.size() - 1);
}

HuffmanNodePtr MinHeap::pop() {
    if (data_.empty()) {
        throw HuffmanError("Cannot extract from an empty min heap.");
    }

    HuffmanNodePtr result = data_.front();
    data_.front() = data_.back();
    data_.pop_back();

    if (!data_.empty()) {
        siftDown(0);
    }

    return result;
}

const HuffmanNodePtr& MinHeap::top() const {
    if (data_.empty()) {
        throw HuffmanError("Cannot read from an empty min heap.");
    }
    return data_.front();
}

bool MinHeap::empty() const noexcept {
    return data_.empty();
}

std::size_t MinHeap::size() const noexcept {
    return data_.size();
}

bool MinHeap::lessNode(const HuffmanNodePtr& lhs, const HuffmanNodePtr& rhs) {
    if (lhs->frequency != rhs->frequency) {
        return lhs->frequency < rhs->frequency;
    }
    if (lhs->isLeaf() != rhs->isLeaf()) {
        return lhs->isLeaf();
    }
    if (lhs->isLeaf() && rhs->isLeaf() && lhs->byte != rhs->byte) {
        return lhs->byte < rhs->byte;
    }
    return lhs->order < rhs->order;
}

void MinHeap::siftUp(std::size_t index) {
    while (index > 0) {
        const std::size_t parent = (index - 1) / 2;
        if (!lessNode(data_[index], data_[parent])) {
            break;
        }
        std::swap(data_[index], data_[parent]);
        index = parent;
    }
}

void MinHeap::siftDown(std::size_t index) {
    while (true) {
        const std::size_t left = (2 * index) + 1;
        const std::size_t right = left + 1;
        std::size_t smallest = index;

        if (left < data_.size() && lessNode(data_[left], data_[smallest])) {
            smallest = left;
        }
        if (right < data_.size() && lessNode(data_[right], data_[smallest])) {
            smallest = right;
        }
        if (smallest == index) {
            break;
        }
        std::swap(data_[index], data_[smallest]);
        index = smallest;
    }
}

} // namespace huff
