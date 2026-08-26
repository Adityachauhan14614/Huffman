#pragma once

#include <cerrno>
#include <cstdio>
#include <cstdlib>
#include <string>
#include <system_error>

#if defined(__has_include)
#  if __has_include(<filesystem>)
#    include <filesystem>
namespace huff {
namespace fs = std::filesystem;
}
#  elif __has_include(<experimental/filesystem>)
#    include <experimental/filesystem>
namespace huff {
namespace fs = std::experimental::filesystem;
}
#  else
#    define HUFFMAN_USE_FALLBACK_FILESYSTEM
#  endif
#else
#  include <filesystem>
namespace huff {
namespace fs = std::filesystem;
}
#endif

#if defined(HUFFMAN_USE_FALLBACK_FILESYSTEM)
#  ifdef _WIN32
#    include <direct.h>
#    include <sys/stat.h>
#  else
#    include <sys/stat.h>
#    include <unistd.h>
#  endif

namespace huff {
namespace fs {

class path {
public:
    path() = default;
    path(const char* value) : value_(value ? value : "") {}
    path(const std::string& value) : value_(value) {}

    std::string string() const { return value_; }
    const char* c_str() const { return value_.c_str(); }
    operator const char*() const { return value_.c_str(); }

    path operator/(const std::string& child) const {
        if (value_.empty()) {
            return path(child);
        }
        const char last = value_[value_.size() - 1];
        if (last == '/' || last == '\\') {
            return path(value_ + child);
        }
        return path(value_ + "\\" + child);
    }

private:
    std::string value_;
};

inline path temp_directory_path() {
    const char* temp = std::getenv("TEMP");
    if (!temp || std::string(temp).empty()) {
        temp = std::getenv("TMP");
    }
    return path((temp && std::string(temp).size() > 0) ? temp : ".");
}

inline bool exists(const path& file, std::error_code& ec) {
    ec.clear();
    struct stat info {};
    return ::stat(file.c_str(), &info) == 0;
}

inline bool is_regular_file(const path& file, std::error_code& ec) {
    ec.clear();
    struct stat info {};
    if (::stat(file.c_str(), &info) != 0) {
        return false;
    }
    return (info.st_mode & S_IFREG) != 0;
}

inline uint64_t file_size(const path& file, std::error_code& ec) {
    ec.clear();
    struct stat info {};
    if (::stat(file.c_str(), &info) != 0) {
        ec = std::make_error_code(std::errc::no_such_file_or_directory);
        return 0;
    }
    return static_cast<uint64_t>(info.st_size);
}

inline bool create_directories(const path& directory) {
#  ifdef _WIN32
    return _mkdir(directory.c_str()) == 0 || errno == EEXIST;
#  else
    return mkdir(directory.c_str(), 0755) == 0 || errno == EEXIST;
#  endif
}

inline bool remove(const path& file, std::error_code& ec) {
    ec.clear();
    return std::remove(file.c_str()) == 0;
}

inline uint64_t remove_all(const path& file) {
    std::remove(file.c_str());
#  ifdef _WIN32
    _rmdir(file.c_str());
#  else
    rmdir(file.c_str());
#  endif
    return 0;
}

} // namespace fs
} // namespace huff
#endif

#if defined(__has_include)
#  if __has_include(<optional>)
#    include <optional>
namespace huff {
template <typename T>
using Optional = std::optional<T>;
}
#  else
namespace huff {
template <typename T>
class Optional {
public:
    Optional() = default;
    Optional(const T& value) : hasValue_(true), value_(value) {}

    bool has_value() const { return hasValue_; }
    explicit operator bool() const { return hasValue_; }
    const T& operator*() const { return value_; }
    T& operator*() { return value_; }

private:
    bool hasValue_ = false;
    T value_{};
};
}
#  endif
#else
#  include <optional>
namespace huff {
template <typename T>
using Optional = std::optional<T>;
}
#endif
