add_executable(huffman_tests
    test_suite.cpp
)

target_link_libraries(huffman_tests PRIVATE huffman_core)

if(MSVC)
    target_compile_options(huffman_tests PRIVATE /W4 /permissive-)
else()
    target_compile_options(huffman_tests PRIVATE -Wall -Wextra -Wpedantic)
endif()

add_test(NAME huffman_tests COMMAND huffman_tests)
