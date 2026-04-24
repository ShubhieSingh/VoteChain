const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { Client, Storage, ID, Permission, Role } = require('node-appwrite');

let AppwriteInputFile = null;
try {
  ({ InputFile: AppwriteInputFile } = require('node-appwrite/dist/inputFile'));
} catch (error) {
  try {
    const appwriteEntryPath = require.resolve('node-appwrite');
    const appwriteInputFilePath = path.join(path.dirname(appwriteEntryPath), 'inputFile.js');
    ({ InputFile: AppwriteInputFile } = require(appwriteInputFilePath));
  } catch (innerError) {
    console.warn('[MediaStorage] InputFile helper not available via node-appwrite dist path');
  }
}

const APPWRITE_ENABLED = String(process.env.APPWRITE_STORAGE_ENABLED || '').toLowerCase() === 'true';
let bucketAccessEnsured = false;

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

const ensureBucketPublicRead = async (storage) => {
  if (bucketAccessEnsured) {
    return;
  }

  const bucketId = process.env.APPWRITE_BUCKET_ID;
  const publicReadPermission = Permission.read(Role.any());

  const bucket = await storage.getBucket(bucketId);
  const permissions = Array.isArray(bucket.permissions) ? bucket.permissions : [];

  if (!permissions.includes(publicReadPermission)) {
    const updatedPermissions = [...permissions, publicReadPermission];
    await storage.updateBucket(
      bucketId,
      bucket.name,
      updatedPermissions,
      bucket.fileSecurity,
      bucket.enabled,
      bucket.maximumFileSize,
      bucket.allowedFileExtensions,
      bucket.compression,
      bucket.encryption,
      bucket.antivirus
    );

    console.log('[MediaStorage] bucket permissions updated with public read');
  }

  bucketAccessEnsured = true;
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

  await ensureBucketPublicRead(storage);

  let appwriteFile;
  if (AppwriteInputFile && typeof AppwriteInputFile.fromBuffer === 'function') {
    appwriteFile = AppwriteInputFile.fromBuffer(buffer, fileName);
    console.log('[MediaStorage] using Appwrite InputFile.fromBuffer');
  } else if (typeof File === 'function') {
    appwriteFile = new File([buffer], fileName, { type: 'image/jpeg' });
    console.log('[MediaStorage] using global File constructor');
  } else {
    throw new Error('No compatible file upload constructor found (InputFile/File unavailable)');
  }

  const file = await storage.createFile(
    process.env.APPWRITE_BUCKET_ID,
    ID.unique(),
    appwriteFile,
    [Permission.read(Role.any())]
  );

  console.log('[MediaStorage] uploadToAppwrite success', {
    fileId: file.$id,
    bucketId: process.env.APPWRITE_BUCKET_ID,
  });

  const endpoint = process.env.APPWRITE_ENDPOINT.replace(/\/$/, '');
  const projectId = encodeURIComponent(process.env.APPWRITE_PROJECT_ID);
  const bucketId = encodeURIComponent(process.env.APPWRITE_BUCKET_ID);
  const fileId = encodeURIComponent(file.$id);
  return `${endpoint}/storage/buckets/${bucketId}/files/${fileId}/view?project=${projectId}`;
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
