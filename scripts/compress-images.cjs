const sharp = require('sharp')
const files = process.argv.slice(2)

async function main() {
  for (const file of files) {
    const buf = await sharp(file).resize({ width: 900 }).jpeg({ quality: 70 }).toBuffer()
    await sharp(buf).toFile(file)
    console.log(file, buf.length)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
