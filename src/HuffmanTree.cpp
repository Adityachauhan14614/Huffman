#include "HuffmanTree.h"

#include "HuffmanError.h"
#include "MinHeap.h"

#include <limits>

namespace huff {

void HuffmanTree::build(const FrequencyTable& frequencies) {
    root_.reset();
    uniqueSymbols_ = 0;
    nodeCount_ = 0;

    MinHeap heap;
    uint64_t order = 0;

    for (std::size_t i = 0; i < frequencies.size(); ++i) {
        if (frequencies[i] == 0) {
            continue;
        }
        heap.push(std::make_shared<HuffmanNode>(static_cast<uint8_t>(i), frequencies[i], order++));
        ++uniqueSymbols_;
        ++nodeCount_;
    }

    if (heap.empty()) {
        return;
    }

    while (heap.size() > 1) {
        auto left = heap.pop();
        auto right = heap.pop();
        if (std::numeric_limits<uint64_t>::max() - left->frequency < right->frequency) {
            throw HuffmanError("Frequency overflow while constructing Huffman tree.");
        }
        heap.push(std::make_shared<HuffmanNode>(left, right, order++));
        ++nodeCount_;
    }

    root_ = heap.pop();
}

const HuffmanNodePtr& HuffmanTree::root() const noexcept {
    return root_;
}

CodeTable HuffmanTree::generateCodes() const {
    CodeTable codes{};
    if (!root_) {
        return codes;
    }

    std::vector<uint8_t> current;
    generateCodesRecursive(root_, current, codes);
    return codes;
}

std::size_t HuffmanTree::uniqueSymbolCount() const noexcept {
    return uniqueSymbols_;
}

std::size_t HuffmanTree::nodeCount() const noexcept {
    return nodeCount_;
}

void HuffmanTree::generateCodesRecursive(const HuffmanNodePtr& node,
                                         std::vector<uint8_t>& current,
                                         CodeTable& codes) const {
    if (!node) {
        return;
    }

    if (node->isLeaf()) {
        if (current.empty()) {
            current.push_back(0);
            codes[node->byte].bits = current;
            current.pop_back();
        } else {
            codes[node->byte].bits = current;
        }
        return;
    }

    current.push_back(0);
    generateCodesRecursive(node->left, current, codes);
    current.pop_back();

    current.push_back(1);
    generateCodesRecursive(node->right, current, codes);
    current.pop_back();
}

uint64_t calculateEncodedBitCount(const FrequencyTable& frequencies, const CodeTable& codes) {
    uint64_t total = 0;
    for (std::size_t i = 0; i < frequencies.size(); ++i) {
        if (frequencies[i] == 0) {
            continue;
        }
        const auto codeLength = static_cast<uint64_t>(codes[i].bits.size());
        if (codeLength == 0) {
            throw HuffmanError("Missing Huffman code for a symbol with non-zero frequency.");
        }
        if (frequencies[i] > std::numeric_limits<uint64_t>::max() / codeLength) {
            throw HuffmanError("Encoded bit count overflow.");
        }
        const uint64_t contribution = frequencies[i] * codeLength;
        if (std::numeric_limits<uint64_t>::max() - total < contribution) {
            throw HuffmanError("Encoded bit count overflow.");
        }
        total += contribution;
    }
    return total;
}

} // namespace huff
