import type { useTranslation } from 'react-i18next'

import '@/i18n/dx747'
import type { Dx747PartOnChannel } from '@/lib/dx747-state'

/** Each wording of a DX747 part, for a part of one layer and for a layered part. */
const wordings = {
  /** The part, and its framed layer, as one short line: "Part 8, layer 2 of 2 (E.PIANO 1)". */
  line: ['dx747Parts.line', 'dx747Parts.lineLayer'],
  /** The notification after a patch reached the part. */
  sent: ['dx747Parts.sent', 'dx747Parts.sentLayer'],
} as const

/**
 * The one place a DX747 part is put into words: the part, with its framed layer when it has more
 * than one, and `name`, the voice that layer plays or the patch just sent to it.
 */
export function dx747PartText(
  t: ReturnType<typeof useTranslation>['t'],
  wording: keyof typeof wordings,
  { layer, layers, part }: Dx747PartOnChannel,
  name: string,
) {
  return t(wordings[wording][layers > 1 ? 1 : 0], { layer, layers, name, part })
}
