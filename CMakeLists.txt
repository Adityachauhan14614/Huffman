cmake_minimum_required(VERSION 3.16)

project(HuffmanCompressionTool VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

option(HUFFMAN_BUILD_TESTS "Build automated tests" ON)

add_library(huffman_core
    src/Benchmark.cpp
    src/BitReader.cpp
    src/BitWriter.cpp
    src/CompressionStats.cpp
    src/FileManager.cpp
    src/HuffmanDecoder.cpp
    src/HuffmanEncoder.cpp
    src/HuffmanFileFormat.cpp
    src/HuffmanTree.cpp
    src/MinHeap.cpp
    src/Verification.cpp
)

target_include_directories(huffman_core PUBLIC include)

if(CMAKE_CXX_COMPILER_ID STREQUAL "GNU"
        AND CMAKE_CXX_COMPILER_VERSION VERSION_GREATER_EQUAL 7
        AND CMAKE_CXX_COMPILER_VERSION VERSION_LESS 9)
    target_link_libraries(huffman_core PUBLIC stdc++fs)
endif()

if(MSVC)
    target_compile_options(huffman_core PRIVATE /W4 /permissive-)
else()
    target_compile_options(huffman_core PRIVATE -Wall -Wextra -Wpedantic)
endif()

add_executable(huffman src/main.cpp)
target_link_libraries(huffman PRIVATE huffman_core)

if(MSVC)
    target_compile_options(huffman PRIVATE /W4 /permissive-)
else()
    target_compile_options(huffman PRIVATE -Wall -Wextra -Wpedantic)
endif()

if(HUFFMAN_BUILD_TESTS)
    enable_testing()
    add_subdirectory(tests)
endif()
