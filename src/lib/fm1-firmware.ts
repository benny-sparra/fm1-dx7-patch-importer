/**
 * Which firmware the connected FM1 runs, from the updater's identity query. M-VAVE's firmware and
 * the FM-1+VA and Felucca replacement firmwares all answer it with their `MODEL_NNN` name, such as
 * `FM-1_015` (docs/fm1-research.md §6.3). The query is the one `00 32` message the editor may send: it reads
 * the name and changes nothing, and no other message in that family is sent.
 */
// prettier-ignore
export const fm1IdentityQuery = Uint8Array.of(
  0xf0, 0x00, 0x32, 0x45, 0x00, 0x00, 0x00, 0x40, 0x7f, 0xf7,
)

// The reply is F0, 39 bytes packing a 34-byte ID block seven bits at a time, least significant bit
// first, and F7. The block is 00 59 11, a 3-byte little-endian length of 27, the 27-byte name field
// (the name, then zeros), and a checksum byte. The checksum is not checked: FM-1+VA keeps M-VAVE
// V15's (20 06 on the wire) under its own name, as a capture from FM-1_089 showed on 2026-09-29.
const identityReplyLength = 41
const identityBlockLength = 34
const identityHeader = [0x00, 0x59, 0x11]
const identityNameStart = 6
const identityNameLength = 27

/**
 * M-VAVE numbers its own releases up to V19, and FM-1+VA's run from FM-1_020. Felucca names release
 * X.Y FM-1_9XY, one digit each, and a development build FM-1_900, so the 900s are Felucca's. SLOOP,
 * a firmware built on Felucca, reports FM-1_900 on every release, so that name may be either.
 * Community firmwares number themselves in the 700s, such as PERF-1's FM-1_700, FMER's FM-1_736,
 * and Hungry Travis's FM-1_797, so those are nobody's in particular: FM-1+VA's releases are far
 * below them (FM-1_102 in November 2026), and taking them for FM-1+VA would offer its preset
 * read, write, and sound controls to a firmware that has none.
 */
const lastMvaveVersion = 19
const lastFm1VaVersion = 899
const communityVersions = { first: 700, last: 799 }
/**
 * CULTBOX, beatcult's groovebox, names every build and release `FM-1_333` (its `tools/build.py`,
 * read 2026-11-29), inside FM-1+VA's range but far above FM-1+VA's releases, so it stays
 * unidentified rather than being offered FM-1+VA's preset read and write.
 */
const cultboxIdentity = 'FM-1_333'
const feluccaOrSloopIdentity = 'FM-1_900'

/**
 * M-VAVE's Official Open firmware names a release `FM-1_8` and six digits (`FM-1_8000012` is V12),
 * a community build `FM1_COMMUNITY_` and a number, and a development build `FM1_OFFICIAL_OPEN`, as
 * its updater matches them (docs/fm1-research.md, "Official Open: released source"). Its port to
 * the SMK-37, SMK37 OPEN, keeps the keyboard's model before the same number
 * (`SMK-37 Pro_8000001` is V1), or names a build `SMK37P_OPEN_` or `SMK37E_OPEN_` and three digits,
 * as its updater matches them (docs/smk37-open-research.md).
 */
const officialOpenIdentity =
  /^(FM1_OFFICIAL_OPEN|FM1_COMMUNITY_\d+|(?:FM-1|SMK-37 Pro|SMK-37 Elite)_8(000\d{3})|SMK37[EP]_OPEN_(\d{3}))$/

/**
 * DX747, Esben von Buchwald's multitimbral DX7 firmware built on Official Open, reports
 * `FM-1_8747747` whatever its release (docs/dx747-research.md). Its six digits are above M-VAVE's
 * 000999, so nothing of M-VAVE's collides, but nothing says how a later DX747 will number itself,
 * so only the name seen is DX747's and any other `FM-1_8` name above 999 stays unidentified.
 */
const dx747Identity = 'FM-1_8747747'

/**
 * FM Lab, jsmith13's DX7 synth built on Dinghy, names release X.Y `FM-1_97Y`, its minor version
 * alone (docs/fm-lab-research.md), so `FM-1_974` is 1.4. That sits in Felucca's 900s, where
 * Felucca would reach it only at release 7, and no other firmware read for the research uses it.
 */
const fmLabIdentity = /^FM-1_97\d$/

/**
 * M-VAVE's SMK-37 keyboard runs the FM1's chip and engines under its own model names, the SMK-37
 * Pro, the SMK-37 Elite, and the MKE-P37, with its own release numbers: `SMK-37 Pro_015` is its
 * V15, not the FM1's (docs/hardware-runs/smk37-2026-11-03.md). Ports of FM-1 firmware keep the
 * model and use their own numbers, such as Skiff's 714 and Felucca's 9XY, so only stock releases,
 * 000 to 099, count as the SMK-37's own firmware.
 */
const smk37Identity = /^(SMK-37 (Pro|Elite)|MKE-P37)_0\d\d$/

/**
 * The SMK-37's models, before the identity's last underscore, whatever firmware follows it: the
 * stock app (`SMK-37 Pro_015`), Skiff (`SMK-37 Pro_714`), and NESynth (`SMK-37_970`) alike, and
 * SMK37 OPEN's build names, which carry the model as their sixth letter (`SMK37P_OPEN_001`).
 */
const smk37Model = /^((SMK-37(?: Pro| Elite)?|MKE-P37)_[^_]*|SMK37[EP]_OPEN_\d{3})$/

/**
 * The hardware that answered, apart from the firmware it runs: an SMK-37 whatever firmware it runs,
 * or an FM1, which is also assumed while nothing has answered. Its photos, finishes, and name
 * follow the device; what the editor sends follows the firmware's profile.
 */
export function fm1Device(firmware: Fm1Firmware): 'fm1' | 'smk37' {
  return 'identity' in firmware && firmware.identity && smk37Model.test(firmware.identity)
    ? 'smk37'
    : 'fm1'
}

/**
 * An FM1 that answered with a name the editor does not recognise keeps that name for the MIDI log;
 * one that never answered has none.
 */
export type Fm1Firmware =
  | { kind: 'checking' }
  | { identity?: string; kind: 'unidentified' }
  | {
      identity: string
      kind: 'dx747' | 'felucca' | 'fm-lab' | 'fm1-va' | 'mvave' | 'official-open' | 'smk37'
    }

/** A firmware the editor names, with the release it reported. */
type NamedFm1Firmware = Extract<Fm1Firmware, { identity: string }>

/**
 * Unpacks 8-bit bytes sent seven bits at a time, least significant bit first, as the identity reply
 * and FM-1+VA's own replies are. Bits left over after the last whole byte are dropped.
 */
export function unpackSevenBitStream(bytes: Uint8Array) {
  const unpacked: number[] = []
  let accumulator = 0
  let bitCount = 0
  for (const byte of bytes) {
    accumulator |= byte << bitCount
    bitCount += 7
    while (bitCount >= 8) {
      unpacked.push(accumulator & 0xff)
      accumulator >>= 8
      bitCount -= 8
    }
  }
  return unpacked
}

/**
 * The name in an identity reply, such as `FM-1_089`, or null when the message is not a valid reply.
 * WebMidi hands an input message over as a plain array, so either form is read.
 */
export function parseFm1IdentityReply(message: Uint8Array | readonly number[]) {
  const data = Uint8Array.from(message)
  if (
    data.length !== identityReplyLength ||
    data[0] !== 0xf0 ||
    data[data.length - 1] !== 0xf7 ||
    data.subarray(1, -1).some((byte) => byte > 0x7f)
  ) {
    return null
  }

  const block = unpackSevenBitStream(data.subarray(1, -1)).slice(0, identityBlockLength)
  if (identityHeader.some((byte, index) => block[index] !== byte)) return null
  const declaredLength = block[3] | (block[4] << 8) | (block[5] << 16)
  if (declaredLength !== identityNameLength) return null

  const field = block.slice(identityNameStart, identityNameStart + identityNameLength)

  const end = field.indexOf(0)
  const name = field.slice(0, end < 0 ? field.length : end)
  if (
    name.length === 0 ||
    name.some((byte) => byte < 0x20 || byte > 0x7e) ||
    field.slice(name.length).some((byte) => byte !== 0)
  ) {
    return null
  }
  return String.fromCharCode(...name)
}

/**
 * Donner's POCKET FM is the FM1 under Donner's name. Its own firmware names itself
 * `POCKET FM_015`, and is M-VAVE's V15 built under that name (docs/fm1-research.md, "Donner's
 * POCKET FM"), so it counts as M-VAVE's firmware at release 15. Only that release has been read:
 * a later one stays unidentified until its image is, so no V16 behaviour is assumed for it.
 */
const donnerIdentity = 'POCKET FM_015'

/**
 * The firmware an identity names. Only an FM1 name numbered as M-VAVE's own releases counts as
 * M-VAVE's firmware, only one numbered as FM-1+VA's counts as FM-1+VA, releases after the tested
 * one included but not the 700s community firmwares use or CULTBOX's FM-1_333, and only one in the 900s counts as Felucca, SLOOP included, but for FM Lab's 970s. DX747's one name counts as DX747, Official Open's
 * forms of name, its SMK-37 port's included, count as Official Open, the SMK-37's stock releases as the SMK-37, and Donner's POCKET FM_015 as
 * M-VAVE's. Any other
 * name is unidentified, so the editor assumes no firmware's behaviour.
 */
export function classifyFm1Firmware(identity: string): Fm1Firmware {
  if (identity === dx747Identity) return { identity, kind: 'dx747' }
  if (officialOpenIdentity.test(identity)) return { identity, kind: 'official-open' }
  if (smk37Identity.test(identity)) return { identity, kind: 'smk37' }
  if (identity === donnerIdentity) return { identity, kind: 'mvave' }
  if (fmLabIdentity.test(identity)) return { identity, kind: 'fm-lab' }
  if (identity === cultboxIdentity) return { identity, kind: 'unidentified' }
  const match = /^FM-1_(\d{3})$/.exec(identity)
  if (!match) return { identity, kind: 'unidentified' }
  const version = Number(match[1])
  if (version <= lastMvaveVersion) return { identity, kind: 'mvave' }
  if (version >= communityVersions.first && version <= communityVersions.last) {
    return { identity, kind: 'unidentified' }
  }
  return { identity, kind: version <= lastFm1VaVersion ? 'fm1-va' : 'felucca' }
}

/** Whether the FM1 is Donner's POCKET FM on Donner's own build of M-VAVE's firmware. */
export function isDonnerFirmware(firmware: Fm1Firmware) {
  return firmware.kind === 'mvave' && firmware.identity === donnerIdentity
}

/**
 * Whether the FM1 may run SLOOP rather than Felucca. Every SLOOP release reports `FM-1_900`, as a
 * Felucca development build does, so the editor names both. They treat the editor's MIDI alike.
 */
export function mayBeSloop(firmware: Fm1Firmware) {
  return firmware.kind === 'felucca' && firmware.identity === feluccaOrSloopIdentity
}

/**
 * The release as its maker names it. M-VAVE calls `FM-1_015` V15 and `FM-1_8000012` Official Open
 * V12, as `SMK-37 Pro_8000001` is SMK37 OPEN V1, the SMK-37's `SMK-37 Pro_015` is its V15, and Felucca calls `FM-1_908` 0.8, and Donner calls `POCKET FM_015` 015, while FM-1+VA's releases, Official Open's community and
 * development builds, DX747, whose name carries no release, and the `FM-1_900` that Felucca's development builds and SLOOP share, go by
 * the name the FM1 reports, such as `FM-1_089`.
 */
export function fm1FirmwareRelease({ identity, kind }: NamedFm1Firmware) {
  // Donner names its release by the number alone, as in DONNER 015.
  if (identity === donnerIdentity) return identity.slice(-3)
  if (kind === 'mvave' || kind === 'smk37') return `V${Number(identity.slice(-3))}`
  if (kind === 'official-open') {
    const [, , release, build] = officialOpenIdentity.exec(identity) ?? []
    if (release ?? build) return `V${Number(release ?? build)}`
  }
  if (kind === 'felucca' && identity !== feluccaOrSloopIdentity) {
    return `${identity.at(-2)}.${identity.at(-1)}`
  }
  return identity
}
