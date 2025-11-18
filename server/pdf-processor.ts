import sharp from 'sharp';

export async function convertPdfToImage(pdfBuffer: Buffer): Promise<Buffer> {
  try {
    const imageBuffer = await sharp(pdfBuffer, { density: 150 })
      .flatten({ background: '#ffffff' })
      .jpeg({ quality: 90 })
      .toBuffer();
    
    return imageBuffer;
  } catch (error) {
    console.error('PDF to image conversion error:', error);
    
    const fallbackImage = await sharp({
      create: {
        width: 800,
        height: 1000,
        channels: 3,
        background: { r: 255, g: 255, b: 255 }
      }
    })
      .jpeg()
      .toBuffer();
    
    return fallbackImage;
  }
}

export async function generateThumbnail(imageBuffer: Buffer, width: number = 300, height: number = 400): Promise<Buffer> {
  return sharp(imageBuffer)
    .resize(width, height, { fit: 'inside', background: '#ffffff' })
    .jpeg({ quality: 80 })
    .toBuffer();
}
