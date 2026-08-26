const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const BUILD_DIR = path.join(ROOT_DIR, 'build');
const FRONTEND_DIR = path.join(ROOT_DIR, 'frontend');
const TEMP_UPLOADS = path.join(ROOT_DIR, 'temp', 'uploads');
const TEMP_OUTPUTS = path.join(ROOT_DIR, 'temp', 'outputs');

console.log('Starting Universal Huffman Studio Production Build...\n');

// 1. Ensure required directories
[BUILD_DIR, TEMP_UPLOADS, TEMP_OUTPUTS].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// 2. Compile C++ Core Engine
const isWindows = process.platform === 'win32';
const binName = isWindows ? 'huffman.exe' : 'huffman';
const binPath = path.join(BUILD_DIR, binName);

const cppFiles = [
  'src/Benchmark.cpp',
  'src/BitReader.cpp',
  'src/BitWriter.cpp',
  'src/CompressionStats.cpp',
  'src/FileManager.cpp',
  'src/HuffmanDecoder.cpp',
  'src/HuffmanEncoder.cpp',
  'src/HuffmanFileFormat.cpp',
  'src/HuffmanTree.cpp',
  'src/MinHeap.cpp',
  'src/Verification.cpp',
  'src/main.cpp'
].join(' ');

console.log('Compiling C++17 Core Engine into ' + binPath + '...');
const compileCmd = `g++ -O3 -std=c++17 -Iinclude ${cppFiles} -o "${binPath}"`;

try {
  execSync(compileCmd, { cwd: ROOT_DIR, stdio: 'inherit' });
  if (!isWindows) {
    fs.chmodSync(binPath, 0o755);
  }
  console.log('C++ Core Engine compiled successfully: ' + binPath + '\n');
} catch (err) {
  console.error('Failed to compile C++ Core Engine: ' + err.message);
  process.exit(1);
}

// 3. Build Frontend
console.log('Building React/Vite Frontend...');
try {
  if (!fs.existsSync(path.join(FRONTEND_DIR, 'node_modules'))) {
    console.log('Installing frontend dependencies...');
    execSync('npm install', { cwd: FRONTEND_DIR, stdio: 'inherit' });
  }
  execSync('npm run build', { cwd: FRONTEND_DIR, stdio: 'inherit' });
  console.log('Frontend build complete.\n');
} catch (err) {
  console.error('Frontend build failed: ' + err.message);
  process.exit(1);
}

console.log('Production Build Finished Successfully!');
