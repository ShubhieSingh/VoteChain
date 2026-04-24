const fs = require('fs');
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
  console.log('[MediaStorage] uploadToAppwrite start', {
    fileName,
    bytes: buffer?.length || 0,
  });

  const storage = getAppwriteStorage();

  if (typeof File !== 'function') {
    throw new Error('File API is not available in this Node runtime');
  }

  const appwriteFile = new File([buffer], fileName, { type: 'image/jpeg' });
  const file = await storage.createFile(
    process.env.APPWRITE_BUCKET_ID,
    ID.unique(),
    appwriteFile
  );

  console.log('[MediaStorage] uploadToAppwrite success', {
    fileId: file.$id,
    bucketId: process.env.APPWRITE_BUCKET_ID,
  });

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
  console.log('[MediaStorage] saveToLocalUploads success', {
    folder,
    fullPath,
    bytes: buffer?.length || 0,
  });
  return `/uploads/${folder}/${finalName}`;
};

const storeImage = async ({ file, folder }) => {
  if (!file || !file.buffer) {
    console.log('[MediaStorage] storeImage skipped (no file buffer)', {
      folder,
      hasFile: Boolean(file),
    });
    return '';
  }

  const safeName = sanitizeName(file.originalname || `${folder}-${Date.now()}.jpg`);

  console.log('[MediaStorage] storeImage start', {
    folder,
    originalname: file.originalname,
    mimetype: file.mimetype,
    incomingBytes: file.size || file.buffer.length || 0,
    appwriteEnabled: APPWRITE_ENABLED,
    appwriteConfigPresent: requiredVarsPresent(),
  });

  try {
    const compressed = await compressImage(file.buffer);
    console.log('[MediaStorage] compression success', {
      folder,
      originalname: file.originalname,
      compressedBytes: compressed.length,
    });

    if (APPWRITE_ENABLED && requiredVarsPresent()) {
      return uploadToAppwrite({ buffer: compressed, fileName: `${safeName}.jpg` });
    }

    return saveToLocalUploads({ buffer: compressed, fileName: safeName, folder });
  } catch (error) {
    console.error('[MediaStorage] storeImage failed', {
      folder,
      originalname: file.originalname,
      message: error.message,
      stack: error.stack,
    });
    throw error;
  }
};

module.exports = {
  storeImage,
};
