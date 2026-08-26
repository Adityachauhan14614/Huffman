const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { execFile } = require('child_process');

const app = express();
const PORT = process.env.PORT || 3001;

const PROJECT_ROOT = path.resolve(__dirname, '..');

function resolveBinaryPath() {
  if (process.env.HUFFMAN_BIN && fs.existsSync(process.env.HUFFMAN_BIN)) {
    return process.env.HUFFMAN_BIN;
  }
  const isWin = process.platform === 'win32';
  const candidates = isWin
    ? [
        path.join(PROJECT_ROOT, 'build', 'huffman.exe'),
        path.join(PROJECT_ROOT, 'build', 'huffman'),
        path.join(PROJECT_ROOT, 'huffman.exe'),
        path.join(PROJECT_ROOT, 'huffman')
      ]
    : [
        path.join(PROJECT_ROOT, 'build', 'huffman'),
        path.join(PROJECT_ROOT, 'build', 'huffman.exe'),
        path.join(PROJECT_ROOT, 'huffman'),
        path.join(PROJECT_ROOT, 'huffman.exe')
      ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      try {
        if (!isWin) {
          fs.chmodSync(candidate, 0o755);
        }
      } catch (_) {}
      return candidate;
    }
  }
  return path.join(PROJECT_ROOT, 'build', isWin ? 'huffman.exe' : 'huffman');
}

const BIN_PATH = resolveBinaryPath();
const UPLOADS_DIR = path.join(PROJECT_ROOT, 'temp', 'uploads');
const OUTPUTS_DIR = path.join(PROJECT_ROOT, 'temp', 'outputs');
const SAMPLES_DIR = path.join(PROJECT_ROOT, 'samples');

// Ensure working directories exist
[UPLOADS_DIR, OUTPUTS_DIR].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Setup multer storage for uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}_${safeName}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 } // 100 MB max
});

app.use(cors());
app.use(express.json());

// Helper function to execute C++ binary and parse JSON output
function runHuffmanCommand(args) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(BIN_PATH)) {
      return reject(new Error(`Huffman binary not found at ${BIN_PATH}. Please compile with npm run build:cpp.`));
    }

    execFile(BIN_PATH, args, { maxBuffer: 32 * 1024 * 1024 }, (error, stdout, stderr) => {
      if (error && !stdout) {
        return reject(new Error(stderr || error.message));
      }

      const trimmed = stdout ? stdout.trim() : '';
      if (!trimmed) {
        return reject(new Error(stderr || 'Binary produced empty output'));
      }

      try {
        const parsed = JSON.parse(trimmed);
        if (parsed.ok === false) {
          return reject(new Error(parsed.error || 'Huffman operation failed'));
        }
        resolve(parsed);
      } catch (jsonErr) {
        reject(new Error(`Failed to parse engine output as JSON: ${trimmed.slice(0, 200)}...`));
      }
    });
  });
}

// 1. Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    engine: 'C++17 Huffman Core Engine',
    binaryExists: fs.existsSync(BIN_PATH),
    binaryPath: BIN_PATH,
    timestamp: new Date().toISOString()
  });
});

// 2. List sample files
app.get('/api/samples', (req, res) => {
  try {
    if (!fs.existsSync(SAMPLES_DIR)) {
      return res.json({ samples: [] });
    }
    const files = fs.readdirSync(SAMPLES_DIR);
    const sampleDetails = files.map((fileName) => {
      const filePath = path.join(SAMPLES_DIR, fileName);
      const stat = fs.statSync(filePath);
      let preview = '';
      try {
        const buffer = fs.readFileSync(filePath);
        preview = buffer.slice(0, 160).toString('utf-8');
      } catch (e) {
        preview = '(Binary content)';
      }
      return {
        name: fileName,
        path: filePath,
        size: stat.size,
        preview
      };
    });
    res.json({ samples: sampleDetails });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Inspect file frequencies & tree structure
app.post('/api/inspect', upload.single('file'), async (req, res) => {
  try {
    let targetPath = '';
    if (req.file) {
      targetPath = req.file.path;
    } else if (req.body.sampleName) {
      targetPath = path.join(SAMPLES_DIR, req.body.sampleName);
    } else if (req.body.filePath) {
      targetPath = req.body.filePath;
    } else {
      return res.status(400).json({ error: 'No file uploaded or sample selected' });
    }

    if (!fs.existsSync(targetPath)) {
      return res.status(404).json({ error: `Target file not found: ${targetPath}` });
    }

    const data = await runHuffmanCommand(['inspect-json', targetPath]);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Compress file
app.post('/api/compress', upload.single('file'), async (req, res) => {
  try {
    let inputPath = '';
    let originalFilename = '';

    if (req.file) {
      inputPath = req.file.path;
      originalFilename = req.file.originalname;
    } else if (req.body.sampleName) {
      inputPath = path.join(SAMPLES_DIR, req.body.sampleName);
      originalFilename = req.body.sampleName;
    } else if (req.body.filePath) {
      inputPath = req.body.filePath;
      originalFilename = path.basename(inputPath);
    } else {
      return res.status(400).json({ error: 'No file provided for compression' });
    }

    const outFileName = `${Date.now()}_${originalFilename}.huff`;
    const outputPath = path.join(OUTPUTS_DIR, outFileName);

    const stats = await runHuffmanCommand(['compress-json', inputPath, outputPath]);
    
    // Also run inspect to get tree & frequencies for immediate visual dashboard
    let inspectData = null;
    try {
      inspectData = await runHuffmanCommand(['inspect-json', inputPath]);
    } catch (e) {
      // Non-fatal
    }

    res.json({
      ...stats,
      originalFilename,
      compressedFileName: outFileName,
      downloadUrl: `/api/download/${outFileName}`,
      treeData: inspectData
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Decompress file
app.post('/api/decompress', upload.single('file'), async (req, res) => {
  try {
    let inputPath = '';
    let originalFilename = '';

    if (req.file) {
      inputPath = req.file.path;
      originalFilename = req.file.originalname;
    } else if (req.body.sampleName) {
      inputPath = path.join(SAMPLES_DIR, req.body.sampleName);
      originalFilename = req.body.sampleName;
    } else if (req.body.filePath) {
      inputPath = req.body.filePath;
      originalFilename = path.basename(inputPath);
    } else {
      return res.status(400).json({ error: 'No .huff file provided for decompression' });
    }

    const baseName = originalFilename.endsWith('.huff')
      ? originalFilename.slice(0, -5)
      : originalFilename;
    const outFileName = `${Date.now()}_${baseName}_restored`;
    const outputPath = path.join(OUTPUTS_DIR, outFileName);

    const result = await runHuffmanCommand(['decompress-json', inputPath, outputPath]);
    
    // Get header stats
    let headerStats = null;
    try {
      headerStats = await runHuffmanCommand(['stats-json', inputPath]);
    } catch (e) {
      // Non-fatal
    }

    res.json({
      ...result,
      decompressedFileName: outFileName,
      downloadUrl: `/api/download/${outFileName}`,
      headerStats
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 6. Verify lossless compression
app.post('/api/verify', upload.fields([{ name: 'originalFile', maxCount: 1 }, { name: 'compressedFile', maxCount: 1 }]), async (req, res) => {
  try {
    let origPath = req.body.originalPath;
    let compPath = req.body.compressedPath;

    if (req.files) {
      if (req.files.originalFile && req.files.originalFile[0]) {
        origPath = req.files.originalFile[0].path;
      }
      if (req.files.compressedFile && req.files.compressedFile[0]) {
        compPath = req.files.compressedFile[0].path;
      }
    }

    if (!origPath || !compPath) {
      return res.status(400).json({ error: 'Both original and compressed file paths are required' });
    }

    const result = await runHuffmanCommand(['verify-json', origPath, compPath]);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 7. Benchmark
app.post('/api/benchmark', upload.single('file'), async (req, res) => {
  try {
    let targetPath = '';
    let fileName = '';

    if (req.file) {
      targetPath = req.file.path;
      fileName = req.file.originalname;
    } else if (req.body.sampleName) {
      targetPath = path.join(SAMPLES_DIR, req.body.sampleName);
      fileName = req.body.sampleName;
    } else if (req.body.filePath) {
      targetPath = req.body.filePath;
      fileName = path.basename(targetPath);
    } else {
      return res.status(400).json({ error: 'No file provided for benchmark' });
    }

    const result = await runHuffmanCommand(['benchmark-json', targetPath]);
    res.json({
      ...result,
      fileName
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 8. Stats for .huff file
app.post('/api/stats', upload.single('file'), async (req, res) => {
  try {
    let targetPath = '';
    if (req.file) {
      targetPath = req.file.path;
    } else if (req.body.sampleName) {
      targetPath = path.join(SAMPLES_DIR, req.body.sampleName);
    } else if (req.body.filePath) {
      targetPath = req.body.filePath;
    } else {
      return res.status(400).json({ error: 'No .huff file provided' });
    }

    const result = await runHuffmanCommand(['stats-json', targetPath]);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 9. Download output or sample files
app.get('/api/download/:filename', (req, res) => {
  const filename = path.basename(req.params.filename);
  let targetPath = path.join(OUTPUTS_DIR, filename);

  if (!fs.existsSync(targetPath)) {
    targetPath = path.join(SAMPLES_DIR, filename);
  }

  if (!fs.existsSync(targetPath)) {
    return res.status(404).send('File not found');
  }

  res.download(targetPath, filename);
});

// Serve frontend build if present
const FRONTEND_DIST = path.join(PROJECT_ROOT, 'frontend', 'dist');
if (fs.existsSync(FRONTEND_DIST)) {
  app.use(express.static(FRONTEND_DIST));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(FRONTEND_DIST, 'index.html'));
    }
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`====================================================`);
  console.log(`  Huffman Studio Backend Server Running on Port ${PORT}`);
  console.log(`  Host: 0.0.0.0`);
  console.log(`  Binary: ${BIN_PATH}`);
  console.log(`====================================================`);
});
