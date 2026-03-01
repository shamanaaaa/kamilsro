import type { Payload } from 'payload'

// ─── Shared helpers ───────────────────────────────────────────────────────────

const CATEGORY_LABEL: Record<string, string> = {
  baterie: 'Batérie (umývadlo, vaňa, bidet)',
  'sprchovy-kut': 'Sprchový kút / dvere',
  sprcha: 'Sprcha / ručná hlavica',
  termostat: 'Termostat',
  'podomietkovy-system': 'Podomietkový systém (iBox / iFrame)',
  ine: 'Iné',
}

const STATUS_LABEL: Record<string, string> = {
  'in-progress': 'V riešení',
  resolved: 'Vybavená',
}

function tableRow(label: string, value: string) {
  if (!value) return ''
  return `
    <tr>
      <td style="padding:6px 12px;color:#6b7280;font-size:13px;white-space:nowrap;vertical-align:top">${label}</td>
      <td style="padding:6px 12px;color:#111827;font-size:13px;vertical-align:top">${value}</td>
    </tr>`
}

/** Short human-readable reference code from the document ID */
function refCode(id: string) {
  return id.slice(-6).toUpperCase()
}

/** Format YYYY-MM from <input type="month"> to Slovak month + year */
function formatInstallDate(val?: string): string {
  if (!val) return ''
  if (/^\d{4}-\d{2}$/.test(val)) {
    const [year, month] = val.split('-')
    return new Date(Number(year), Number(month) - 1).toLocaleDateString('sk-SK', {
      month: 'long',
      year: 'numeric',
    })
  }
  return val
}

async function send(
  payload: Payload,
  opts: { from?: string; replyTo?: string; to: string; subject: string; html: string; attachments?: any[] },
) {
  await (payload.sendEmail as (opts: unknown) => Promise<void>)({
    from: process.env.SMTP_FROM,
    ...opts,
  })
}

// ─── 1. Notification to Kamil ─────────────────────────────────────────────────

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

export async function sendWarrantyNotification(
  payload: Payload,
  data: WarrantyEmailData,
  requestId: string,
) {
  const to = process.env.NOTIFY_EMAIL
  if (!to) {
    console.warn('[mailer] NOTIFY_EMAIL not set — skipping notification email.')
    return
  }

  const categoryLabel = CATEGORY_LABEL[data.productCategory] ?? data.productCategory
  const date = new Date().toLocaleDateString('sk-SK', { day: 'numeric', month: 'long', year: 'numeric' })
  const brandColor =
    data.brand === 'hansgrohe' ? '#c3002f' : data.brand === 'HANSA' ? '#003875' : '#0e4fa3'
  const ref = refCode(requestId)

  const html = `
<!DOCTYPE html><html lang="sk">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:Arial,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;max-width:600px;width:100%">

  <tr><td style="background:${brandColor};padding:20px 28px">
    <p style="margin:0;color:#fff;font-size:22px;font-weight:bold">${data.brand}</p>
    <p style="margin:4px 0 0;color:rgba(255,255,255,.75);font-size:13px">Nová žiadosť o pozáručný servis · ${date} · <strong>#${ref}</strong></p>
  </td></tr>

  <tr><td style="padding:24px 28px 0">
    <p style="margin:0 0 12px;font-size:11px;font-weight:bold;letter-spacing:.08em;text-transform:uppercase;color:#9ca3af">Produkt</p>
    <table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden">
      ${tableRow('Kategória', categoryLabel)}
      ${tableRow('Výrobok', data.product ?? '')}
      ${tableRow('Kat. číslo', data.catalogNumber ?? '')}
      ${tableRow('Dátum montáže', formatInstallDate(data.installationDate))}
    </table>
  </td></tr>

  <tr><td style="padding:20px 28px 0">
    <p style="margin:0 0 8px;font-size:11px;font-weight:bold;letter-spacing:.08em;text-transform:uppercase;color:#9ca3af">Popis závady</p>
    <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:14px 16px;font-size:14px;color:#111827;white-space:pre-wrap;line-height:1.6">${data.defectDescription}</div>
  </td></tr>

  <tr><td style="padding:20px 28px 0">
    <p style="margin:0 0 12px;font-size:11px;font-weight:bold;letter-spacing:.08em;text-transform:uppercase;color:#9ca3af">Kontakt</p>
    <table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden">
      ${tableRow('Meno', `${data.firstName} ${data.lastName}`)}
      ${tableRow('Firma', data.companyName ?? '')}
      ${tableRow('Adresa', `${data.street}, ${data.postalCode} ${data.city}`)}
      ${tableRow('Štát', data.country)}
      ${tableRow('Telefón', data.phone)}
      ${tableRow('E-mail', `<a href="mailto:${data.email}" style="color:#1a3c5e">${data.email}</a>`)}
    </table>
  </td></tr>

  ${data.photos.length > 0 ? `
  <tr><td style="padding:20px 28px 0">
    <p style="margin:0 0 8px;font-size:11px;font-weight:bold;letter-spacing:.08em;text-transform:uppercase;color:#9ca3af">Fotografie (${data.photos.length})</p>
    <p style="margin:0;font-size:13px;color:#6b7280">Fotografie sú priložené ako prílohy k tomuto e-mailu.</p>
  </td></tr>` : ''}

  <tr><td style="padding:24px 28px">
    <hr style="border:none;border-top:1px solid #e5e7eb;margin:0 0 16px">
    <p style="margin:0;font-size:12px;color:#9ca3af">Moja Kúpeľňa · <a href="${process.env.NEXT_PUBLIC_SERVER_URL}/prehled" style="color:#1a3c5e">Otvoriť prehľad</a></p>
  </td></tr>

</table></td></tr></table>
</body></html>`

  await send(payload, {
    replyTo: data.email, // ← Kamil can hit Reply and it goes to the customer
    to,
    subject: `[Servis #${ref}] ${data.brand} – ${data.firstName} ${data.lastName}`,
    html,
    attachments: data.photos.map((p, i) => ({
      filename: p.filename || `foto-${i + 1}.jpg`,
      content: p.buffer,
      contentType: p.contentType,
    })),
  })
}

// ─── 2. Confirmation to customer ─────────────────────────────────────────────

export async function sendCustomerConfirmation(
  payload: Payload,
  data: Pick<
    WarrantyEmailData,
    'firstName' | 'lastName' | 'email' | 'brand' | 'productCategory' | 'defectDescription'
  >,
  requestId: string,
) {
  const ref = refCode(requestId)
  const categoryLabel = CATEGORY_LABEL[data.productCategory] ?? data.productCategory
  const brandColor =
    data.brand === 'hansgrohe' ? '#c3002f' : data.brand === 'HANSA' ? '#003875' : '#0e4fa3'

  const html = `
<!DOCTYPE html><html lang="sk">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:Arial,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;max-width:600px;width:100%">

  <tr><td style="background:${brandColor};padding:20px 28px">
    <p style="margin:0;color:#fff;font-size:20px;font-weight:bold">Moja Kúpeľňa</p>
    <p style="margin:4px 0 0;color:rgba(255,255,255,.75);font-size:13px">Potvrdenie žiadosti o pozáručný servis</p>
  </td></tr>

  <tr><td style="padding:28px 28px 0">
    <p style="margin:0;font-size:16px;color:#111827;font-weight:600">Dobrý deň, ${data.firstName},</p>
    <p style="margin:12px 0 0;font-size:14px;color:#374151;line-height:1.7">
      vaša žiadosť o pozáručný servis bola úspešne prijatá. Ozveme sa vám čo najskôr
      na túto e-mailovú adresu alebo na telefónne číslo, ktoré ste uviedli.
    </p>
  </td></tr>

  <tr><td style="padding:20px 28px 0">
    <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;padding:16px 20px">
      <p style="margin:0 0 4px;font-size:11px;font-weight:bold;letter-spacing:.08em;text-transform:uppercase;color:#9ca3af">Číslo žiadosti</p>
      <p style="margin:0;font-size:24px;font-weight:bold;color:#1a3c5e;letter-spacing:.05em">#${ref}</p>
      <p style="margin:8px 0 0;font-size:12px;color:#9ca3af">Uveďte toto číslo pri komunikácii s nami.</p>
    </div>
  </td></tr>

  <tr><td style="padding:20px 28px 0">
    <p style="margin:0 0 12px;font-size:11px;font-weight:bold;letter-spacing:.08em;text-transform:uppercase;color:#9ca3af">Súhrn žiadosti</p>
    <table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden">
      ${tableRow('Značka', data.brand)}
      ${tableRow('Kategória', categoryLabel)}
      ${tableRow('Popis závady', data.defectDescription.slice(0, 200) + (data.defectDescription.length > 200 ? '…' : ''))}
    </table>
  </td></tr>

  <tr><td style="padding:20px 28px 0">
    <p style="margin:0 0 12px;font-size:11px;font-weight:bold;letter-spacing:.08em;text-transform:uppercase;color:#9ca3af">Kontakt</p>
    <table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden">
      ${tableRow('E-mail', '<a href="mailto:kamil.pivnik@gmail.com" style="color:#1a3c5e">kamil.pivnik@gmail.com</a>')}
      ${tableRow('Telefón', '<a href="tel:+421903317172" style="color:#1a3c5e">0903 317 172</a>')}
    </table>
  </td></tr>

  <tr><td style="padding:24px 28px">
    <hr style="border:none;border-top:1px solid #e5e7eb;margin:0 0 16px">
    <p style="margin:0;font-size:12px;color:#9ca3af">
      Kamil Pivník – Moja Kúpeľňa · Tento e-mail bol vygenerovaný automaticky, neodpovedajte naň.
      V prípade otázok nás kontaktujte priamo.
    </p>
  </td></tr>

</table></td></tr></table>
</body></html>`

  await send(payload, {
    to: data.email,
    subject: `Žiadosť o servis prijatá (#${ref}) – Moja Kúpeľňa`,
    html,
  })
}

// ─── 3. Status-change notification to customer ───────────────────────────────

export async function sendStatusChangeNotification(
  payload: Payload,
  doc: {
    id: string
    firstName: string
    lastName: string
    email: string
    brand: string
    status: string
  },
) {
  // Only notify for meaningful forward-progress statuses
  if (doc.status !== 'in-progress' && doc.status !== 'resolved') return

  const ref = refCode(String(doc.id))
  const statusLabel = STATUS_LABEL[doc.status]
  const brandColor =
    doc.brand === 'hansgrohe' ? '#c3002f' : doc.brand === 'HANSA' ? '#003875' : '#0e4fa3'

  const isResolved = doc.status === 'resolved'

  const bodyText = isResolved
    ? `vaša žiadosť o pozáručný servis (č. <strong>#${ref}</strong>) bola <strong>vybavená</strong>. Ďakujeme za vašu dôveru a tešíme sa na ďalšiu spoluprácu.`
    : `vaša žiadosť o pozáručný servis (č. <strong>#${ref}</strong>) je aktuálne <strong>v riešení</strong>. Čoskoro sa vám ozveme s ďalšími informáciami.`

  const html = `
<!DOCTYPE html><html lang="sk">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:Arial,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;max-width:600px;width:100%">

  <tr><td style="background:${brandColor};padding:20px 28px">
    <p style="margin:0;color:#fff;font-size:20px;font-weight:bold">Moja Kúpeľňa</p>
    <p style="margin:4px 0 0;color:rgba(255,255,255,.75);font-size:13px">Aktualizácia žiadosti #${ref} · ${statusLabel}</p>
  </td></tr>

  <tr><td style="padding:28px 28px 0">
    <p style="margin:0;font-size:16px;color:#111827;font-weight:600">Dobrý deň, ${doc.firstName},</p>
    <p style="margin:12px 0 0;font-size:14px;color:#374151;line-height:1.7">${bodyText}</p>
  </td></tr>

  <tr><td style="padding:20px 28px 0">
    <p style="margin:0 0 12px;font-size:11px;font-weight:bold;letter-spacing:.08em;text-transform:uppercase;color:#9ca3af">Kontakt</p>
    <table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden">
      ${tableRow('E-mail', '<a href="mailto:kamil.pivnik@gmail.com" style="color:#1a3c5e">kamil.pivnik@gmail.com</a>')}
      ${tableRow('Telefón', '<a href="tel:+421903317172" style="color:#1a3c5e">0903 317 172</a>')}
    </table>
  </td></tr>

  <tr><td style="padding:24px 28px">
    <hr style="border:none;border-top:1px solid #e5e7eb;margin:0 0 16px">
    <p style="margin:0;font-size:12px;color:#9ca3af">
      Kamil Pivník – Moja Kúpeľňa · Tento e-mail bol vygenerovaný automaticky, neodpovedajte naň.
    </p>
  </td></tr>

</table></td></tr></table>
</body></html>`

  await send(payload, {
    to: doc.email,
    subject: `${isResolved ? 'Žiadosť vybavená ✓' : 'Žiadosť v riešení'} (#${ref}) – Moja Kúpeľňa`,
    html,
  })
}
