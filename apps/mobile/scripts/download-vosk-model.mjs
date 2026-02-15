import { execSync } from 'child_process';
import fs from 'fs';
import https from 'https';
import path from 'path';

const MODEL_URL =
  'https://alphacephei.com/vosk/models/vosk-model-small-en-us-0.15.zip';
const MODEL_NAME = 'model-en-us';
const ASSETS_DIR = path.resolve('assets/vosk-model');
const MODEL_PATH = path.join(ASSETS_DIR, MODEL_NAME);
const ZIP_PATH = path.join(ASSETS_DIR, 'model.zip');

const downloadFile = (url, dest) => {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https
      .get(url, (response) => {
        if (response.statusCode === 302 || response.statusCode === 301) {
          // Follow redirect
          return downloadFile(response.headers.location, dest)
            .then(resolve)
            .catch(reject);
        }

        const totalSize = parseInt(response.headers['content-length'], 10);
        let downloaded = 0;

        response.on('data', (chunk) => {
          downloaded += chunk.length;
          const percent = ((downloaded / totalSize) * 100).toFixed(1);
          process.stdout.write(
            `\r📥 Downloading: ${percent}% (${(downloaded / 1024 / 1024).toFixed(1)}MB / ${(totalSize / 1024 / 1024).toFixed(1)}MB)`
          );
        });

        response.pipe(file);

        file.on('finish', () => {
          file.close(() => {
            console.log('\n✅ Download complete!');
            resolve();
          });
        });
      })
      .on('error', (err) => {
        fs.unlink(dest, () => {});
        reject(err);
      });
  });
};

const unzipFile = (zipPath, destDir) => {
  console.log('📦 Extracting model...');
  try {
    // Try unzip command (macOS/Linux)
    execSync(`unzip -q "${zipPath}" -d "${destDir}"`, { stdio: 'inherit' });
  } catch {
    // Fallback: try using node's built-in if available
    console.error(
      '❌ unzip command not found. Please install unzip or extract manually.'
    );
    throw new Error('Extraction failed');
  }
};

(async () => {
  try {
    console.log('🎙️  Vosk Model Setup\n');

    // Check if model already exists
    if (fs.existsSync(MODEL_PATH)) {
      console.log('✅ Vosk model already exists at:', MODEL_PATH);
      console.log('   Delete it first if you want to re-download.');
      process.exit(0);
    }

    // Create assets directory if it doesn't exist
    if (!fs.existsSync(ASSETS_DIR)) {
      fs.mkdirSync(ASSETS_DIR, { recursive: true });
      console.log('📁 Created directory:', ASSETS_DIR);
    }

    // Download the model
    console.log('📥 Downloading Vosk model (~40MB)...');
    console.log('   From:', MODEL_URL);
    await downloadFile(MODEL_URL, ZIP_PATH);

    // Extract the model
    unzipFile(ZIP_PATH, ASSETS_DIR);

    // Rename extracted folder to expected name
    const extractedFolder = fs
      .readdirSync(ASSETS_DIR)
      .find((f) => f.startsWith('vosk-model-small-en-us'));

    if (extractedFolder) {
      const extractedPath = path.join(ASSETS_DIR, extractedFolder);
      fs.renameSync(extractedPath, MODEL_PATH);
      console.log(`✅ Renamed ${extractedFolder} → ${MODEL_NAME}`);
    } else {
      throw new Error('Extracted folder not found. The zip structure may have changed.');
    }

    // Clean up zip file
    fs.unlinkSync(ZIP_PATH);
    console.log('🧹 Cleaned up zip file');

    console.log('\n✅ Vosk model setup complete!');
    console.log('   Model location:', MODEL_PATH);
    console.log('   You can now use wake word detection features.');
  } catch (err) {
    console.error('\n❌ Setup failed:', err.message);
    console.error('\n💡 Manual setup:');
    console.error(
      '   1. Download: https://alphacephei.com/vosk/models/vosk-model-small-en-us-0.15.zip'
    );
    console.error('   2. Extract to: assets/vosk-model/');
    console.error('   3. Rename folder to: model-en-us');
    process.exit(1);
  }
})();
