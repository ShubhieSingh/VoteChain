const fs = require('fs');
const os = require('os');
const path = require('path');
const sharp = require('sharp');
const { Client, Storage, ID } = require('node-appwrite');

const APPWRITE_ENABLED = String(process.env.APPWRITE_STORAGE_ENABLED || '').toLowerCase() === 'true';

const requiredVarsPresent = () => {
  return Boolean(
    process.env.APPWRITE_ENDPOINT &&
      process.env.APPWRITE_PROJECT_ID &&
      process.env.APPWRITE_API_KEY &&
      process.env.APPWRITE_BUCKET_ID
  );
};

const getAppwriteStorage = () => {
  const client = new Client()
    .setEndpoint(process.env.APPWRITE_ENDPOINT)
    .setProject(process.env.APPWRITE_PROJECT_ID)
    .setKey(process.env.APPWRITE_API_KEY);

  return new Storage(client);
};

const sanitizeName = (originalName) => {
  const base = originalName ? originalName.replace(/\s+/g, '-').toLowerCase() : `upload-${Date.now()}`;
  return base.replace(/[^a-z0-9._-]/g, '');
};

const compressImage = async (buffer) => {
  return sharp(buffer)
    .rotate()
    .resize({
      width: 1280,
      height: 1280,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .jpeg({ quality: 75, mozjpeg: true })
    .toBuffer();
};

const uploadToAppwrite = async ({ buffer, fileName }) => {
  const storage = getAppwriteStorage();

  const tempDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'votechain-upload-'));
  const tempFilePath = path.join(tempDir, `${Date.now()}-${fileName}`);
  await fs.promises.writeFile(tempFilePath, buffer);

  let file;
  try {
    file = await storage.createFile(
      process.env.APPWRITE_BUCKET_ID,
      ID.unique(),
      fs.createReadStream(tempFilePath)
    );
  } finally {
    await fs.promises.rm(tempDir, { recursive: true, force: true });
  }

  const endpoint = process.env.APPWRITE_ENDPOINT.replace(/\/$/, '');
  return `${endpoint}/storage/buckets/${process.env.APPWRITE_BUCKET_ID}/files/${file.$id}/view?project=${process.env.APPWRITE_PROJECT_ID}`;
};

const saveToLocalUploads = async ({ buffer, fileName, folder }) => {
  const uploadDir = path.join(__dirname, '..', 'uploads', folder);
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const finalName = `${Date.now()}-${fileName.replace(/\.[^.]+$/, '')}.jpg`;
  const fullPath = path.join(uploadDir, finalName);
  await fs.promises.writeFile(fullPath, buffer);
  return `/uploads/${folder}/${finalName}`;
};

const storeImage = async ({ file, folder }) => {
  if (!file || !file.buffer) {
    return '';
  }

  const compressed = await compressImage(file.buffer);
  const safeName = sanitizeName(file.originalname || `${folder}-${Date.now()}.jpg`);

  if (APPWRITE_ENABLED && requiredVarsPresent()) {
    return uploadToAppwrite({ buffer: compressed, fileName: `${safeName}.jpg` });
  }

  return saveToLocalUploads({ buffer: compressed, fileName: safeName, folder });
};

module.exports = {
  storeImage,
};
