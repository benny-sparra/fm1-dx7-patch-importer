/**
 * British English for what the editor says about DX747's parts. Only the part status shows it, and
 * that loads only on DX747, so it loads with it rather than with the page: `@/i18n/dx747` adds it
 * to `en-GB`. Every other locale keeps this section in its own file.
 */
export default {
  dx747Parts: {
    part: 'Patches go to part {{part}} on channel {{channel}}.',
    partLayer:
      'Patches go to part {{part}}, layer {{layer}} of {{layers}}, on channel {{channel}}.',
    noPart:
      'No DX747 part has note channel {{channel}}, so patches are not sent. Choose a part’s channel as the note channel in MIDI settings, or give a part channel {{channel}} on the FM1.',
    sent: 'Sent “{{name}}” to part {{part}}.',
    sentLayer: 'Sent “{{name}}” to part {{part}}, layer {{layer}} of {{layers}}.',
  },
}
