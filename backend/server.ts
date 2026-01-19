
import express from 'express';
import cors from 'cors';
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

const DOWNLOADS_DIR = path.join(__dirname, 'downloads');
if (!fs.existsSync(DOWNLOADS_DIR)) {
  fs.mkdirSync(DOWNLOADS_DIR);
}

// Serve static files from downloads directory
app.use('/downloads', express.static(DOWNLOADS_DIR));

app.post('/api/download', async (req, res) => {
  const { url } = req.body;

  if (!url) return res.status(400).json({ error: 'URL is required' });

  console.log(`Starting download for: ${url}`);

  const outputPattern = path.join(DOWNLOADS_DIR, `video_${Date.now()}.%(ext)s`);
  const ytDlpPath = path.join(__dirname, '..', 'bin', 'yt-dlp');

  // Use yt-dlp to download the video
  // Without FFmpeg, we must use 'best' to get a single file that has both video and audio.
  const downloader = spawn(ytDlpPath, [
    '-f', 'best',
    '--no-playlist',
    '-o', outputPattern,
    url
  ]);

  let lastOutputFile = '';
  downloader.stdout.on('data', (data) => {
    const output = data.toString();
    console.log(`yt-dlp: ${output}`);
    const match = output.match(/Destination: (.*)/);
    if (match && match[1]) {
      lastOutputFile = match[1].trim();
    }
  });

  let errorOutput = '';
  downloader.stderr.on('data', (data) => {
    errorOutput += data.toString();
    console.error(`yt-dlp error: ${data}`);
  });

  downloader.on('close', (code) => {
    if (code === 0) {
      // Find the file if we missed it from stdout
      if (!lastOutputFile || !fs.existsSync(lastOutputFile)) {
        const files = fs.readdirSync(DOWNLOADS_DIR)
          .map(f => ({ name: f, time: fs.statSync(path.join(DOWNLOADS_DIR, f)).mtime.getTime() }))
          .sort((a, b) => b.time - a.time);

        if (files.length > 0) {
          lastOutputFile = path.join(DOWNLOADS_DIR, files[0].name);
        }
      }

      const finalFilename = path.basename(lastOutputFile);
      console.log(`Download completed: ${finalFilename}`);
      res.json({
        success: true,
        downloadUrl: `http://localhost:3001/downloads/${finalFilename}`,
        filename: finalFilename
      });
    } else {
      console.error(`yt-dlp exited with code ${code}`);
      res.status(500).json({
        error: 'Download failed',
        details: errorOutput
      });
    }
  });
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
