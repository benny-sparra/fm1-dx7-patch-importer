import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

import '@/i18n/dx747'
import { InfoNotice } from '@/components/ui/info-notice'
import { useToast } from '@/components/ui/toast'
import { useDx747PartState } from '@/hooks/use-dx747-part-state'
import type { Dx747PartOnChannel } from '@/lib/dx747-state'
import { cn } from '@/lib/utils'

type Dx747PartStatusProps = {
  midi: Parameters<typeof useDx747PartState>[0]
}

/**
 * Which DX747 part the note channel reaches, under the header: one short line naming the part and,
 * for a layered part, the framed layer a patch replaces, or a notice that no part has the channel,
 * so a patch is not sent. A patch sent from a slot is confirmed in a notification naming its part.
 * The live region stays mounted so the notice is announced.
 */
export function Dx747PartStatus({ midi }: Dx747PartStatusProps) {
  const { t } = useTranslation()
  const toast = useToast()
  const { channel, trackDelivery } = midi
  const part = useDx747PartState(midi)

  const partText = (target: Dx747PartOnChannel) =>
    target.layers > 1
      ? t('dx747Parts.partLayer', { ...target, channel })
      : t('dx747Parts.part', { ...target, channel })

  useEffect(() => {
    if (trackDelivery?.announce && trackDelivery.delivery.type === 'sent-to-part') {
      const { name, part: target } = trackDelivery.delivery
      toast.success(
        target.layers > 1
          ? t('dx747Parts.sentLayer', { ...target, name })
          : t('dx747Parts.sent', { ...target, name }),
      )
    }
  }, [t, toast, trackDelivery])

  const delivery = trackDelivery?.delivery
  // Until a read answers, a send that found no part says so.
  const noPart =
    part === undefined
      ? delivery?.type === 'no-part' && delivery.channel === channel
      : part === null

  // The class goes through `cn`, as in every lazy chunk with JSX: see `OfficialOpenTrackStatus`.
  return (
    <div className={cn('empty:hidden')}>
      <div className="empty:hidden" role="status">
        {noPart ? (
          <InfoNotice>
            <p>{t('dx747Parts.noPart', { channel })}</p>
          </InfoNotice>
        ) : null}
      </div>
      {part ? <p className="text-sm text-muted-foreground">{partText(part)}</p> : null}
    </div>
  )
}
