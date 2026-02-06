import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';





const app = express();
const PORT = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const uploadsDir = path.join(__dirname, 'uploads');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });


app.use('/uploads', express.static(uploadsDir));

app.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({
        success: false,
      message: 'Nem érkezett fájl a kérésben'
    });
  }

  res.status(201).json({
    success: true,
    message: 'Fájl sikeresen feltöltve',
    file: {
      filename: req.file.filename,
      url: `http://localhost:${PORT}/uploads/${req.file.filename}`
    }
  });
});


app.get('/files', (req, res) => {
  fs.readdir(uploadsDir, (err, files) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Nem sikerült beolvasni a fájlokat'
      });
    }

    const fileList = files.map(file => ({
      filename: file,
      url: `http://localhost:${PORT}/uploads/${file}`
    }));

    res.json(fileList);
  });
});

app.get('/', (req, res) => {
  res.json({
    message: 'Express fájlfeltöltő szerver fut',
    endpoints: {
      upload: 'POST /upload',
      files: 'GET /files'
    }
  });
});


app.listen(PORT, () => {
  console.log(`Szerver fut: http://localhost:${PORT}`);
});