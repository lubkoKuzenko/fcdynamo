import config from '@payload-config'
import { getPayload } from 'payload'

/** Payload Local API для серверних компонентів Next.js (без HTTP-запитів). */
export const getPayloadClient = () => getPayload({ config })
