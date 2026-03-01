import { unlink } from 'fs/promises'
import path from 'path'
import type { CollectionConfig } from 'payload'
import { sendStatusChangeNotification } from '@/lib/mailer'

const UPLOADS_DIR = path.join(process.cwd(), 'uploads', 'warranty-requests')

export const WarrantyRequests: CollectionConfig = {
  slug: 'warranty-requests',
  hooks: {
    afterDelete: [
      async ({ doc }) => {
        const photos: Array<{ url?: string }> = doc.photos ?? []
        await Promise.allSettled(
          photos.map(async (photo) => {
            const filename = photo.url?.split('/').pop()
            if (!filename) return
            try {
              await unlink(path.join(UPLOADS_DIR, filename))
            } catch (err: any) {
              if (err.code !== 'ENOENT') console.error('[warranty] failed to delete file:', filename, err)
            }
          }),
        )
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, req, operation }) => {
        if (operation === 'update' && doc.status !== previousDoc?.status && doc.email) {
          sendStatusChangeNotification(req.payload, {
            id: String(doc.id),
            firstName: doc.firstName,
            lastName: doc.lastName,
            email: doc.email,
            brand: doc.brand,
            status: doc.status,
          }).catch((err) => req.payload.logger.error({ err }, '[warranty] status email failed'))
        }
      },
    ],
  },
  admin: {
    defaultColumns: ['lastName', 'firstName', 'brand', 'productCategory', 'status', 'email', 'createdAt'],
    useAsTitle: 'lastName',
    group: 'Servis',
  },
  access: {
    create: () => true,
    read: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    // --- Status ---
    {
      name: 'status',
      label: 'Stav',
      type: 'select',
      defaultValue: 'new',
      admin: {
        position: 'sidebar',
      },
      options: [
        { label: 'Nová', value: 'new' },
        { label: 'V riešení', value: 'in-progress' },
        { label: 'Vybavená', value: 'resolved' },
      ],
    },
    // --- Internal notes ---
    {
      name: 'notes',
      label: 'Interné poznámky',
      type: 'textarea',
      admin: {
        position: 'sidebar',
        description: 'Interné poznámky pre Kamila — zákazník ich nikdy neuvidí.',
      },
    },
    // --- Brand & category ---
    {
      name: 'brand',
      label: 'Značka výrobcu',
      type: 'select',
      required: true,
      options: [
        { label: 'hansgrohe', value: 'hansgrohe' },
        { label: 'HANSA', value: 'HANSA' },
        { label: 'GROHE', value: 'GROHE' },
      ],
    },
    {
      name: 'productCategory',
      label: 'Kategória produktu',
      type: 'select',
      required: true,
      options: [
        { label: 'Batérie (umývadlo, vaňa, bidet)', value: 'baterie' },
        { label: 'Sprchový kút / dvere', value: 'sprchovy-kut' },
        { label: 'Sprcha / ručná hlavica', value: 'sprcha' },
        { label: 'Termostat', value: 'termostat' },
        { label: 'Podomietkový systém (iBox / iFrame)', value: 'podomietkovy-system' },
        { label: 'Iné', value: 'ine' },
      ],
    },
    // --- Product details ---
    {
      name: 'catalogNumber',
      label: 'Katalógové číslo',
      type: 'text',
    },
    {
      name: 'product',
      label: 'Názov výrobku',
      type: 'text',
    },
    {
      name: 'installationDate',
      label: 'Približné datum montáže',
      type: 'text',
    },
    {
      name: 'defectDescription',
      label: 'Popis závady',
      type: 'textarea',
      required: true,
    },
    // --- Contact ---
    {
      name: 'firstName',
      label: 'Meno',
      type: 'text',
      required: true,
    },
    {
      name: 'lastName',
      label: 'Priezvisko',
      type: 'text',
      required: true,
    },
    {
      name: 'companyName',
      label: 'Názov firmy',
      type: 'text',
    },
    {
      name: 'street',
      label: 'Ulica a číslo domu',
      type: 'text',
      required: true,
    },
    {
      name: 'city',
      label: 'Mesto',
      type: 'text',
      required: true,
    },
    {
      name: 'postalCode',
      label: 'PSČ',
      type: 'text',
      required: true,
    },
    {
      name: 'country',
      label: 'Štát',
      type: 'text',
      required: true,
      defaultValue: 'Slovenská republika',
    },
    {
      name: 'phone',
      label: 'Telefónne číslo',
      type: 'text',
      required: true,
    },
    {
      name: 'email',
      label: 'E-mail',
      type: 'email',
      required: true,
    },
    {
      name: 'photos',
      label: 'Fotografie závady',
      type: 'array',
      admin: {
        description: 'Nahraté fotografie zo servisného formulára',
      },
      fields: [
        {
          name: 'url',
          label: 'URL súboru',
          type: 'text',
          required: true,
        },
        {
          name: 'filename',
          label: 'Názov súboru',
          type: 'text',
        },
      ],
    },
  ],
  timestamps: true,
}
