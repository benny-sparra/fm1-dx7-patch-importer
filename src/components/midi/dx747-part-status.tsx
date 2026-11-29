import { useEffect, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import '@/i18n/dx747'
import { dx747PartText } from '@/components/midi/dx747-part-text'
import { InfoNotice } from '@/components/ui/info-notice'
import { useToast } from '@/components/ui/toast'
import { useDx747PartState } from '@/hooks/use-dx747-part-state'
import { cn } from '@/lib/utils'

type Dx747PartStatusProps = {
  /**
   * The help button for `text`, which the eager page renders as a `HelpPopover`: importing it here
   * made Rolldown split the help popover out of the entry, 722 B, as `rack-panel` once did.
   */
  help: (label: string, text: string) => ReactNode
  midi: Parameters<typeof useDx747PartState>[0]
}

/**
 * Which DX747 part the note channel reaches, under the header: one short line naming the part, for
 * a layered part the framed layer a patch replaces, and the voice it plays, or one short notice that
 * no part has the channel, so a patch is not sent, each with its explanation behind a help button.
 * The editor leaves the no-part notice to this, so it shows in one place. A patch sent from a slot is confirmed in a notification naming its part.
 * The live region stays mounted so the notice is announced.
 */
export function Dx747PartStatus({ help, midi }: Dx747PartStatusProps) {
  const { t } = useTranslation()
  const toast = useToast()
  const { channel, trackDelivery } = midi
  const part = useDx747PartState(midi)

  useEffect(() => {
    if (trackDelivery?.announce && trackDelivery.delivery.type === 'sent-to-part') {
      const { name, part: target } = trackDelivery.delivery
      toast.success(dx747PartText(t, 'sent', target, name))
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
            <p className="flex items-center gap-1">
              <span>{t('dx747Parts.noPart', { channel })}</span>
              {help(t('dx747Parts.helpLabel'), t('dx747Parts.noPartHelp', { channel }))}
            </p>
          </InfoNotice>
        ) : null}
      </div>
      {part ? (
        <p className="flex items-center gap-1 text-sm text-muted-foreground">
          <span>{dx747PartText(t, 'line', part, part.voiceName)}</span>
          {help(t('dx747Parts.helpLabel'), t('dx747Parts.partHelp', { channel }))}
        </p>
      ) : null}
    </div>
  )
}
