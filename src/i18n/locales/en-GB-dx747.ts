/**
 * British English for what the editor says about DX747's parts. Only the part status shows it, and
 * that loads only on DX747, so it loads with it rather than with the page: `@/i18n/dx747` adds it
 * to `en-GB`. Every other locale keeps this section in its own file.
 */
export default {
  dx747Parts: {
    line: 'Part {{part}} ({{name}})',
    lineLayer: 'Part {{part}}, layer {{layer}} of {{layers}} ({{name}})',
    partHelp:
      'A patch you click or open goes to this part, on note channel {{channel}}, as an unsaved edit. On a part with several layers it replaces the layer framed on the FM1; frame another there to send to it.',
    noPart: 'No part on channel {{channel}}',
    noPartHelp:
      'No DX747 part has note channel {{channel}}, so patches are not sent. Choose a part’s channel as the note channel in MIDI settings, or give a part channel {{channel}} on the FM1.',
    helpLabel: 'DX747 parts',
    sent: 'Sent “{{name}}” to part {{part}}.',
    sentLayer: 'Sent “{{name}}” to part {{part}}, layer {{layer}} of {{layers}}.',
  },
}
