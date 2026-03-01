import type { Payload } from 'payload'

const CATEGORY_LABEL: Record<string, string> = {
  baterie: 'Batérie (umývadlo, vaňa, bidet)',
  'sprchovy-kut': 'Sprchový kút / dvere',
  sprcha: 'Sprcha / ručná hlavica',
  termostat: 'Termostat',
  'podomietkovy-system': 'Podomietkový systém (iBox / iFrame)',
  ine: 'Iné',
}

export interface WarrantyEmailData {
  brand: string
  productCategory: string
  catalogNumber?: string
  product?: string
  installationDate?: string
  defectDescription: string
  firstName: string
  lastName: string
  companyName?: string
  street: string
  city: string
  postalCode: string
  country: string
  phone: string
  email: string
  photos: Array<{ buffer: Buffer; filename: string; contentType: string }>
}

function row(label: string, value: string) {
  if (!value) return ''
  return `
    <tr>
      <td style="padding:6px 12px;color:#6b7280;font-size:13px;white-space:nowrap;vertical-align:top">${label}</td>
      <td style="padding:6px 12px;color:#111827;font-size:13px;vertical-align:top">${value}</td>
    </tr>`
}

export async function sendWarrantyNotification(payload: Payload, data: WarrantyEmailData) {
  const to = process.env.NOTIFY_EMAIL
  if (!to) {
    console.warn('[mailer] NOTIFY_EMAIL not set — skipping notification email.')
    return
  }

  const categoryLabel = CATEGORY_LABEL[data.productCategory] ?? data.productCategory
  const date = new Date().toLocaleDateString('sk-SK', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const brandColor =
    data.brand === 'hansgrohe' ? '#c3002f' : data.brand === 'HANSA' ? '#003875' : '#0e4fa3'

  const html = `
<!DOCTYPE html>
<html lang="sk">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:Arial,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;max-width:600px;width:100%">

        <!-- Header -->
        <tr>
          <td style="background:${brandColor};padding:20px 28px">
            <p style="margin:0;color:#fff;font-size:22px;font-weight:bold">${data.brand}</p>
            <p style="margin:4px 0 0;color:rgba(255,255,255,.75);font-size:13px">Nová žiadosť o pozáručný servis · ${date}</p>
          </td>
        </tr>

        <!-- Product section -->
        <tr><td style="padding:24px 28px 0">
          <p style="margin:0 0 12px;font-size:11px;font-weight:bold;letter-spacing:.08em;text-transform:uppercase;color:#9ca3af">Produkt</p>
          <table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden">
            ${row('Kategória', categoryLabel)}
            ${row('Výrobok', data.product ?? '')}
            ${row('Kat. číslo', data.catalogNumber ?? '')}
            ${row('Dátum montáže', data.installationDate ?? '')}
          </table>
        </td></tr>

        <!-- Defect section -->
        <tr><td style="padding:20px 28px 0">
          <p style="margin:0 0 8px;font-size:11px;font-weight:bold;letter-spacing:.08em;text-transform:uppercase;color:#9ca3af">Popis závady</p>
          <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:14px 16px;font-size:14px;color:#111827;white-space:pre-wrap;line-height:1.6">${data.defectDescription}</div>
        </td></tr>

        <!-- Contact section -->
        <tr><td style="padding:20px 28px 0">
          <p style="margin:0 0 12px;font-size:11px;font-weight:bold;letter-spacing:.08em;text-transform:uppercase;color:#9ca3af">Kontakt</p>
          <table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden">
            ${row('Meno', `${data.firstName} ${data.lastName}`)}
            ${row('Firma', data.companyName ?? '')}
            ${row('Adresa', `${data.street}, ${data.postalCode} ${data.city}`)}
            ${row('Štát', data.country)}
            ${row('Telefón', data.phone)}
            ${row('E-mail', `<a href="mailto:${data.email}" style="color:#1a3c5e">${data.email}</a>`)}
          </table>
        </td></tr>

        ${
          data.photos.length > 0
            ? `
        <!-- Photos note -->
        <tr><td style="padding:20px 28px 0">
          <p style="margin:0 0 8px;font-size:11px;font-weight:bold;letter-spacing:.08em;text-transform:uppercase;color:#9ca3af">Fotografie (${data.photos.length})</p>
          <p style="margin:0;font-size:13px;color:#6b7280">Fotografie sú priložené ako prílohy k tomuto e-mailu.</p>
        </td></tr>`
            : ''
        }

        <!-- Footer -->
        <tr><td style="padding:24px 28px;margin-top:8px">
          <hr style="border:none;border-top:1px solid #e5e7eb;margin:0 0 16px">
          <p style="margin:0;font-size:12px;color:#9ca3af">Moja Kúpeľňa · Servisný formulár · <a href="${process.env.NEXT_PUBLIC_SERVER_URL}/prehled" style="color:#1a3c5e">Otvoriť prehľad</a></p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`

  const attachments = data.photos.map((photo, i) => ({
    filename: photo.filename || `foto-${i + 1}.jpg`,
    content: photo.buffer,
    contentType: photo.contentType,
  }))

  // Payload's SendEmailOptions type is narrow, but the nodemailer adapter
  // passes all options through to transporter.sendMail() — attachments work at runtime.
  await payload.sendEmail({
    from: process.env.SMTP_FROM,
    to,
    subject: `[Servis] ${data.brand} – ${data.firstName} ${data.lastName}`,
    html,
    attachments,
  } as any)
}
