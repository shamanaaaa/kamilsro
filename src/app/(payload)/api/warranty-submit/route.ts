import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { mkdir, writeFile } from 'fs/promises'
import path from 'path'
import { sendWarrantyNotification, sendCustomerConfirmation } from '@/lib/mailer'

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10 MB per file
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic']
const UPLOAD_DIR = path.join(process.cwd(), 'uploads', 'warranty-requests')
const PUBLIC_PATH = '/api/uploads/warranty-requests'

// ─── Rate limiting (in-memory, per IP) ───────────────────────────────────────
const RATE_LIMIT_MAX = 3
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000 // 10 minutes
const rateMap = new Map<string, { count: number; resetAt: number }>()

function getClientIp(req: Request): string {
  const xff = (req as any).headers.get('x-forwarded-for') as string | null
  if (xff) return xff.split(',')[0].trim()
  return ((req as any).headers.get('x-real-ip') as string | null) ?? 'unknown'
}

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const entry = rateMap.get(ip)
  if (!entry || entry.resetAt < now) {
    rateMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
    return false
  }
  if (entry.count >= RATE_LIMIT_MAX) return true
  entry.count++
  return false
}

export async function POST(request: Request) {
  try {
    if (isRateLimited(getClientIp(request))) {
      return NextResponse.json(
        { error: 'Príliš veľa žiadostí. Skúste znova o 10 minút.' },
        { status: 429 },
      )
    }

    const formData = await request.formData()

    // ── Extract text fields ────────────────────────────────────────────────
    function str(key: string) {
      return (formData.get(key) as string | null) ?? ''
    }

    const brand = str('brand')
    const productCategory = str('productCategory')
    const defectDescription = str('defectDescription')
    const firstName = str('firstName')
    const lastName = str('lastName')
    const email = str('email')
    const phone = str('phone')
    const street = str('street')
    const city = str('city')
    const postalCode = str('postalCode')
    const country = str('country') || 'Slovenská republika'

    // Optional fields
    const catalogNumber = str('catalogNumber')
    const product = str('product')
    const installationDate = str('installationDate')
    const companyName = str('companyName')

    // Basic required-field validation
    if (!brand || !productCategory || !defectDescription || !firstName || !lastName || !email || !phone || !street || !city || !postalCode) {
      return NextResponse.json({ error: 'Chýbajú povinné polia.' }, { status: 400 })
    }

    // ── Validate and buffer all files upfront ─────────────────────────────
    const files = formData.getAll('photos') as File[]
    const photoData: Array<{ buffer: Buffer; filename: string; uniqueName: string; contentType: string }> = []

    for (const file of files) {
      if (!(file instanceof File) || file.size === 0) continue

      if (!ALLOWED_TYPES.includes(file.type)) {
        return NextResponse.json(
          { error: `Nepodporovaný typ súboru: ${file.name}. Povolené: JPG, PNG, WEBP, GIF, HEIC.` },
          { status: 400 },
        )
      }
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: `Súbor ${file.name} je príliš veľký (max 10 MB).` },
          { status: 400 },
        )
      }

      const safeName = file.name
        .replace(/[^a-zA-Z0-9._-]/g, '_')
        .replace(/_{2,}/g, '_')
        .slice(0, 80)
      const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${safeName}`
      const buffer = Buffer.from(await file.arrayBuffer())

      photoData.push({ buffer, filename: file.name, uniqueName, contentType: file.type })
    }

    // ── Save files to disk ────────────────────────────────────────────────
    await mkdir(UPLOAD_DIR, { recursive: true })
    await Promise.all(
      photoData.map(({ buffer, uniqueName }) =>
        writeFile(path.join(UPLOAD_DIR, uniqueName), buffer),
      ),
    )

    const savedPhotos = photoData.map(({ uniqueName, filename }) => ({
      url: `${PUBLIC_PATH}/${uniqueName}`,
      filename,
    }))

    // ── Create Payload document ───────────────────────────────────────────
    const payload = await getPayload({ config })

    const doc = await payload.create({
      collection: 'warranty-requests',
      data: {
        brand: brand as any,
        productCategory: productCategory as any,
        catalogNumber,
        product,
        installationDate,
        defectDescription,
        firstName,
        lastName,
        companyName,
        street,
        city,
        postalCode,
        country,
        phone,
        email,
        photos: savedPhotos,
      },
    })

    const requestId = String(doc.id)
    const emailData = {
      brand,
      productCategory,
      catalogNumber,
      product,
      installationDate,
      defectDescription,
      firstName,
      lastName,
      companyName,
      street,
      city,
      postalCode,
      country,
      phone,
      email,
      photos: photoData.map(({ buffer, filename, contentType }) => ({ buffer, filename, contentType })),
    }

    // ── Fire-and-forget emails (don't block the response) ────────────────
    sendWarrantyNotification(payload, emailData, requestId).catch((err) =>
      console.error('[warranty-submit] notification email error:', err),
    )
    sendCustomerConfirmation(payload, emailData, requestId).catch((err) =>
      console.error('[warranty-submit] confirmation email error:', err),
    )

    return NextResponse.json({ success: true, requestId }, { status: 201 })
  } catch (err) {
    console.error('[warranty-submit] error:', err)
    return NextResponse.json({ error: 'Nastala serverová chyba. Skúste znova.' }, { status: 500 })
  }
}
