import sharp from 'sharp'
import { readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const dir = 'public/crops'
const files = (await readdir(dir)).filter((f) => f.endsWith('.jpg'))
for (const file of files) {
  const src = path.join(dir, file)
  const buf = await sharp(src).resize({ width: 900, withoutEnlargement: true }).jpeg({ quality: 78, mozjpeg: true }).toBuffer()
  await writeFile(src, buf)
  console.log(file, Math.round(buf.length / 1024) + ' KB')
}
