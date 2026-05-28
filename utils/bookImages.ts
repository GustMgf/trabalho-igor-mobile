import { Directory, File, Paths } from 'expo-file-system';

const BOOK_IMAGES_FOLDER = 'book-images';

function getBookImagesDirectory() {
  const directory = new Directory(Paths.document, BOOK_IMAGES_FOLDER);
  directory.create({ idempotent: true, intermediates: true });
  return directory;
}

function getImageExtension(uri: string, originalName?: string | null) {
  const source = originalName || uri.split('?')[0];
  const match = source.match(/\.([a-zA-Z0-9]+)$/);
  return match ? match[1].toLowerCase() : 'jpg';
}

export async function saveBookImage(sourceUri: string, originalName?: string | null) {
  const directory = getBookImagesDirectory();
  const extension = getImageExtension(sourceUri, originalName);
  const fileName = `livro-${Date.now()}-${Math.round(Math.random() * 100000)}.${extension}`;
  const target = new File(directory, fileName);

  new File(sourceUri).copy(target);

  return fileName;
}

export function getBookImageUri(fileName?: string | null) {
  if (!fileName) {
    return null;
  }

  return new File(Paths.document, BOOK_IMAGES_FOLDER, fileName).uri;
}
