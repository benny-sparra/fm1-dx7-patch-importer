import { afterEach, describe, expect, it, vi } from 'vitest'

import { createNamedBank, renameNamedBank, type NamedBank } from '@/lib/named-bank'
import { makeDefaultFm1Effects } from '@/lib/fm1-effects'
import { emptyPatchLibrary, importVoices, makeDemoVoices } from '@/lib/patch-library'
import { capturedEightBitRecord, capturedEightBitVoice } from '@/test/fm1-va-eight-bit'
import {
  capturedVirtualAnalogRecord,
  virtualAnalogVoiceBeyondDx7Ranges,
} from '@/test/fm1-va-virtual-analog'
import {
  addStoredNamedBank,
  deleteStoredNamedBank,
  listStoredNamedBanks,
  loadStoredPatchLibrary,
  saveStoredNamedBank,
  runTransaction,
  saveStoredPatchLibrary,
} from '@/lib/patch-library-storage'
import { installFakeIndexedDb } from '@/test/fake-indexed-db'

type FakeRequest<T> = {
  error: DOMException | null
  onerror: (() => void) | null
  onsuccess: (() => void) | null
  result: T
}

function makeRequest<T>(result: T): FakeRequest<T> {
  return { error: null, onerror: null, onsuccess: null, result }
}

function installIndexedDb(readResult?: unknown) {
  const writeRequest = makeRequest<IDBValidKey>('current')
  const readRequest = makeRequest(readResult)
  const put = vi.fn(() => writeRequest)
  const add = vi.fn(() => writeRequest)
  const transaction = {
    error: null as DOMException | null,
    onabort: null as (() => void) | null,
    oncomplete: null as (() => void) | null,
    onerror: null as (() => void) | null,
    objectStore: () => ({ add, get: () => readRequest, getAll: () => readRequest, put }),
  }
  const database = {
    close: vi.fn(),
    createObjectStore: vi.fn(),
    objectStoreNames: { contains: vi.fn(() => false) },
    transaction: vi.fn(() => transaction),
  }
  const openRequest = {
    ...makeRequest(database),
    onblocked: null as (() => void) | null,
    onupgradeneeded: null as (() => void) | null,
  }

  const open = vi.fn(() => openRequest)
  vi.stubGlobal('indexedDB', { open })

  return { add, database, open, openRequest, put, readRequest, transaction, writeRequest }
}

async function openDatabase(openRequest: FakeRequest<unknown>) {
  openRequest.onsuccess?.()
  await Promise.resolve()
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('saveStoredPatchLibrary', () => {
  it('returns no workspace when IndexedDB has no saved record', async () => {
    const fake = installIndexedDb()
    const loading = loadStoredPatchLibrary()

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    await expect(loading).resolves.toBeNull()
  })

  it('loads version 2 workspaces with untitled bank names', async () => {
    const fake = installIndexedDb({
      effects: {},
      loadedBanks: ['A'],
      savedAt: '2026-08-12T12:00:00.000Z',
      version: 2,
      voices: {},
    })
    const loading = loadStoredPatchLibrary()

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    await expect(loading).resolves.toMatchObject({
      bankDescriptions: {},
      bankNames: {},
      favourites: [],
      version: 9,
      workspaceBanks: ['A', 'B', 'C', 'D'],
    })
  })

  it('loads version 1 workspaces, which stored no effects, with default effects', async () => {
    const [voice] = makeDemoVoices()
    const fake = installIndexedDb({
      loadedBanks: ['A'],
      savedAt: '2026-07-01T12:00:00.000Z',
      version: 1,
      voices: { 'bank-A-1': voice },
    })
    const loading = loadStoredPatchLibrary()

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    await expect(loading).resolves.toEqual({
      bankDescriptions: {},
      bankNames: {},
      effects: { 'bank-A-1': makeDefaultFm1Effects() },
      eightBit: {},
      favourites: [],
      loadedBanks: ['A'],
      records: {},
      savedAt: '2026-07-01T12:00:00.000Z',
      version: 9,
      virtualAnalog: {},
      voices: { 'bank-A-1': voice },
      workspaceBanks: ['A', 'B', 'C', 'D'],
    })
    expect(fake.put).not.toHaveBeenCalled()
  })

  it('keeps bank names from version 3 workspaces and gives them the four standard banks', async () => {
    const fake = installIndexedDb({
      bankNames: { A: '  Pianos  ', B: 'Leads' },
      effects: {},
      loadedBanks: ['A', 'B'],
      savedAt: '2026-08-14T12:00:00.000Z',
      version: 3,
      voices: {},
    })
    const loading = loadStoredPatchLibrary()

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    await expect(loading).resolves.toMatchObject({
      bankDescriptions: {},
      bankNames: { A: 'Pianos', B: 'Leads' },
      loadedBanks: ['A', 'B'],
      version: 9,
      workspaceBanks: ['A', 'B', 'C', 'D'],
    })
  })

  it('restores added empty workspace banks from version 4 storage', async () => {
    const fake = installIndexedDb({
      bankNames: {},
      effects: {},
      loadedBanks: [],
      savedAt: '2026-08-17T08:00:00.000Z',
      version: 4,
      voices: {},
      workspaceBanks: ['A', 'B', 'C', 'D', 'E'],
    })
    const loading = loadStoredPatchLibrary()

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    await expect(loading).resolves.toMatchObject({
      bankDescriptions: {},
      loadedBanks: [],
      version: 9,
      workspaceBanks: ['A', 'B', 'C', 'D', 'E'],
    })
  })

  it('restores normalized bank descriptions from version 5 storage', async () => {
    const fake = installIndexedDb({
      bankDescriptions: { A: '  Friday performance  ', Z: 'Missing bank' },
      bankNames: { A: 'Studio Favourites' },
      effects: {},
      loadedBanks: [],
      savedAt: '2026-08-17T08:00:00.000Z',
      version: 5,
      voices: {},
      workspaceBanks: ['A', 'B', 'C', 'D'],
    })
    const loading = loadStoredPatchLibrary()

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    await expect(loading).resolves.toMatchObject({
      bankDescriptions: { A: 'Friday performance' },
      bankNames: { A: 'Studio Fav' },
      favourites: [],
      version: 9,
    })
  })

  it('restores favourites from version 6 storage, with their origins and effects', async () => {
    const [voice, other] = makeDemoVoices()
    const effects = makeDefaultFm1Effects()
    effects[0] = 1
    const fake = installIndexedDb({
      bankDescriptions: {},
      bankNames: {},
      effects: {},
      favourites: [
        { effects, id: 'favourite-1', origin: { bankName: 'Pianos' }, voice },
        { effects: undefined, id: 'favourite-2', origin: { bankNumber: 3 }, voice: other },
      ],
      loadedBanks: [],
      savedAt: '2026-09-27T08:00:00.000Z',
      version: 6,
      voices: {},
      workspaceBanks: ['A', 'B', 'C', 'D'],
    })
    const loading = loadStoredPatchLibrary()

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    await expect(loading).resolves.toMatchObject({
      favourites: [
        { effects, id: 'favourite-1', origin: { bankName: 'Pianos' }, voice },
        {
          effects: makeDefaultFm1Effects(),
          id: 'favourite-2',
          origin: { bankNumber: 3 },
          voice: other,
        },
      ],
      version: 9,
    })
  })

  it('loads a version 6 workspace, from before records were kept, with no records', async () => {
    const [voice] = makeDemoVoices()
    const fake = installIndexedDb({
      bankDescriptions: {},
      bankNames: {},
      effects: {},
      favourites: [{ effects: makeDefaultFm1Effects(), id: 'f', origin: { bankNumber: 1 }, voice }],
      loadedBanks: ['A'],
      savedAt: '2026-09-27T08:00:00.000Z',
      version: 6,
      voices: { 'bank-A-1': voice },
      workspaceBanks: ['A', 'B', 'C', 'D'],
    })
    const loading = loadStoredPatchLibrary()

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    const loaded = await loading
    expect(loaded?.records).toEqual({})
    expect(loaded?.favourites[0]).not.toHaveProperty('record')
  })

  it('restores the FM-1+VA records of slots and favourites from version 7 storage', async () => {
    const [voice] = makeDemoVoices()
    const record = Uint8Array.from({ length: 59 }, (_, index) => 0xff - index)
    const favouriteRecord = Uint8Array.from({ length: 59 }, (_, index) => index)
    const fake = installIndexedDb({
      bankDescriptions: {},
      bankNames: {},
      effects: {},
      favourites: [
        {
          effects: makeDefaultFm1Effects(),
          id: 'f',
          origin: { bankNumber: 1 },
          record: favouriteRecord,
          voice,
        },
      ],
      loadedBanks: ['A'],
      records: { 'bank-A-1': record },
      savedAt: '2026-10-03T08:00:00.000Z',
      version: 7,
      voices: { 'bank-A-1': voice },
      workspaceBanks: ['A', 'B', 'C', 'D'],
    })
    const loading = loadStoredPatchLibrary()

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    const loaded = await loading
    expect(loaded?.records).toEqual({ 'bank-A-1': record })
    expect(loaded?.favourites[0].record).toEqual(favouriteRecord)
  })

  it('drops a version 7 record that is the wrong size or names an empty slot, keeping the rest', async () => {
    const [voice] = makeDemoVoices()
    const record = new Uint8Array(59)
    const fake = installIndexedDb({
      bankDescriptions: {},
      bankNames: {},
      effects: {},
      favourites: [],
      loadedBanks: ['A'],
      records: { 'bank-A-1': record, 'bank-A-2': new Uint8Array(58), 'bank-A-3': record },
      savedAt: '2026-10-03T08:00:00.000Z',
      version: 7,
      voices: { 'bank-A-1': voice, 'bank-A-2': voice },
      workspaceBanks: ['A', 'B', 'C', 'D'],
    })
    const loading = loadStoredPatchLibrary()

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    const loaded = await loading
    expect(loaded?.records).toEqual({ 'bank-A-1': record })
    expect(Object.keys(loaded?.voices ?? {})).toEqual(['bank-A-1', 'bank-A-2'])
  })

  it('restores Virtual Analog presets from version 8 storage exactly as stored', async () => {
    const [voice] = makeDemoVoices()
    const record = capturedVirtualAnalogRecord()
    const virtualAnalog = virtualAnalogVoiceBeyondDx7Ranges()
    const effects = makeDefaultFm1Effects()
    effects[4] = 1
    const fake = installIndexedDb({
      bankDescriptions: {},
      bankNames: {},
      effects: { 'bank-A-1': makeDefaultFm1Effects(), 'bank-A-2': effects },
      favourites: [],
      loadedBanks: ['A'],
      records: { 'bank-A-2': record },
      savedAt: '2026-10-04T08:00:00.000Z',
      version: 8,
      virtualAnalog: { 'bank-A-2': virtualAnalog },
      voices: { 'bank-A-1': voice },
      workspaceBanks: ['A', 'B', 'C', 'D'],
    })
    const loading = loadStoredPatchLibrary()

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    const loaded = await loading
    expect(loaded?.virtualAnalog).toEqual({ 'bank-A-2': virtualAnalogVoiceBeyondDx7Ranges() })
    expect(loaded?.records).toEqual({ 'bank-A-2': record })
    expect(loaded?.effects['bank-A-2']).toEqual(effects)
    expect(Object.keys(loaded?.voices ?? {})).toEqual(['bank-A-1'])
  })

  it('restores 8-Bit presets from version 9 storage exactly as stored', async () => {
    const [voice] = makeDemoVoices()
    const eightBitRecord = capturedEightBitRecord()
    const virtualAnalogRecord = capturedVirtualAnalogRecord()
    const effects = makeDefaultFm1Effects()
    effects[8] = 1
    const fake = installIndexedDb({
      bankDescriptions: {},
      bankNames: {},
      effects: {
        'bank-A-1': makeDefaultFm1Effects(),
        'bank-A-2': makeDefaultFm1Effects(),
        'bank-A-3': effects,
      },
      eightBit: { 'bank-A-3': capturedEightBitVoice() },
      favourites: [],
      loadedBanks: ['A'],
      records: { 'bank-A-2': virtualAnalogRecord, 'bank-A-3': eightBitRecord },
      savedAt: '2026-10-10T12:00:00.000Z',
      version: 9,
      virtualAnalog: { 'bank-A-2': virtualAnalogVoiceBeyondDx7Ranges() },
      voices: { 'bank-A-1': voice },
      workspaceBanks: ['A', 'B', 'C', 'D'],
    })
    const loading = loadStoredPatchLibrary()

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    const loaded = await loading
    expect(loaded?.eightBit).toEqual({ 'bank-A-3': capturedEightBitVoice() })
    expect(loaded?.virtualAnalog).toEqual({ 'bank-A-2': virtualAnalogVoiceBeyondDx7Ranges() })
    expect(loaded?.records).toEqual({ 'bank-A-2': virtualAnalogRecord, 'bank-A-3': eightBitRecord })
    expect(loaded?.effects['bank-A-3']).toEqual(effects)
    expect(Object.keys(loaded?.voices ?? {})).toEqual(['bank-A-1'])
  })

  it('gives a version 8 workspace no 8-Bit presets', async () => {
    const fake = installIndexedDb({
      bankDescriptions: {},
      bankNames: {},
      effects: {},
      favourites: [],
      loadedBanks: ['A'],
      records: {},
      savedAt: '2026-10-04T08:00:00.000Z',
      version: 8,
      virtualAnalog: {},
      voices: {},
      workspaceBanks: ['A', 'B', 'C', 'D'],
    })
    const loading = loadStoredPatchLibrary()

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    expect((await loading)?.eightBit).toEqual({})
  })

  it('classifies a workspace with an unreadable 8-Bit preset as incompatible', async () => {
    const fake = installIndexedDb({
      bankDescriptions: {},
      bankNames: {},
      effects: {},
      eightBit: { 'bank-A-1': new Uint8Array(128).fill(0x80) },
      favourites: [],
      loadedBanks: ['A'],
      records: {},
      savedAt: '2026-10-10T12:00:00.000Z',
      version: 9,
      virtualAnalog: {},
      voices: {},
      workspaceBanks: ['A', 'B', 'C', 'D'],
    })
    const loading = loadStoredPatchLibrary()

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    await expect(loading).rejects.toMatchObject({ code: 'incompatible' })
    expect(fake.put).not.toHaveBeenCalled()
  })

  it('classifies a workspace with an unreadable Virtual Analog preset as incompatible', async () => {
    const fake = installIndexedDb({
      bankDescriptions: {},
      bankNames: {},
      effects: {},
      favourites: [],
      loadedBanks: ['A'],
      records: {},
      savedAt: '2026-10-04T08:00:00.000Z',
      version: 8,
      virtualAnalog: { 'bank-A-1': new Uint8Array(128).fill(0x80) },
      voices: {},
      workspaceBanks: ['A', 'B', 'C', 'D'],
    })
    const loading = loadStoredPatchLibrary()

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    await expect(loading).rejects.toMatchObject({ code: 'incompatible' })
    expect(fake.put).not.toHaveBeenCalled()
  })

  it('classifies a workspace with an unreadable favourite as incompatible without changing it', async () => {
    const fake = installIndexedDb({
      bankDescriptions: {},
      bankNames: {},
      effects: {},
      favourites: [{ id: 'favourite-1', origin: { bankNumber: 1 }, voice: { data: 'bad' } }],
      loadedBanks: [],
      savedAt: '2026-09-27T08:00:00.000Z',
      version: 6,
      voices: {},
      workspaceBanks: ['A', 'B', 'C', 'D'],
    })
    const loading = loadStoredPatchLibrary()

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    await expect(loading).rejects.toMatchObject({ code: 'incompatible' })
    expect(fake.put).not.toHaveBeenCalled()
  })

  it('classifies a malformed saved record as incompatible without changing it', async () => {
    const fake = installIndexedDb({
      bankDescriptions: {},
      bankNames: {},
      effects: {},
      loadedBanks: [],
      savedAt: '2026-08-17T08:00:00.000Z',
      version: 5,
      voices: null,
      workspaceBanks: ['A', 'B', 'C', 'D'],
    })
    const loading = loadStoredPatchLibrary()

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    await expect(loading).rejects.toMatchObject({
      code: 'incompatible',
    })
    expect(fake.put).not.toHaveBeenCalled()
  })

  it('treats stored banks as authoritative and compacts legacy gaps', async () => {
    const shiftedVoice = { data: new Uint8Array(128), name: 'SHIFTED' }
    const shiftedEffects = makeDefaultFm1Effects()
    const fake = installIndexedDb({
      bankDescriptions: { C: 'Third bank' },
      bankNames: { C: 'Stage' },
      effects: { 'bank-C-1': shiftedEffects },
      loadedBanks: ['A', 'C'],
      savedAt: '2026-08-17T08:00:00.000Z',
      version: 5,
      voices: { 'bank-C-1': shiftedVoice },
      workspaceBanks: ['A', 'C'],
    })
    const loading = loadStoredPatchLibrary()

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    await expect(loading).resolves.toMatchObject({
      bankDescriptions: { B: 'Third bank' },
      bankNames: { B: 'Stage' },
      loadedBanks: ['A', 'B'],
      workspaceBanks: ['A', 'B'],
    })
    const loaded = await loading
    expect(loaded?.voices['bank-B-1']).toEqual(shiftedVoice)
    expect(loaded?.effects['bank-B-1']).toEqual(shiftedEffects)
    expect(loaded?.voices['bank-C-1']).toBeUndefined()
  })

  it('upgrades the database without replacing the existing workspace store', async () => {
    const fake = installIndexedDb()
    fake.database.objectStoreNames.contains
      .mockReturnValueOnce(true)
      .mockReturnValueOnce(true)
      .mockReturnValueOnce(false)
    const saving = saveStoredPatchLibrary(emptyPatchLibrary(), null)

    fake.openRequest.onupgradeneeded?.()
    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()
    await saving

    expect(fake.open).toHaveBeenCalledWith('fm1-librarian', 3)
    expect(fake.database.createObjectStore).toHaveBeenCalledOnce()
    expect(fake.database.createObjectStore).toHaveBeenCalledWith('fx-presets', { keyPath: 'id' })
  })

  it('resolves only after the write transaction commits', async () => {
    const fake = installIndexedDb()
    const saving = saveStoredPatchLibrary(emptyPatchLibrary(), null)
    let settled = false
    void saving.finally(() => {
      settled = true
    })

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    await Promise.resolve()
    await Promise.resolve()

    expect(settled).toBe(false)

    fake.transaction.oncomplete?.()

    await expect(saving).resolves.toEqual(expect.any(String))
    expect(fake.put).toHaveBeenCalledWith(
      expect.objectContaining({
        bankDescriptions: {},
        bankNames: {},
        favourites: [],
        version: 9,
        workspaceBanks: ['A', 'B', 'C', 'D'],
      }),
      'current',
    )
    expect(fake.database.close).toHaveBeenCalledOnce()
  })

  it('rejects when the write transaction aborts after its request succeeds', async () => {
    const fake = installIndexedDb()
    const saving = saveStoredPatchLibrary(emptyPatchLibrary(), null)

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.error = new DOMException('Write aborted', 'AbortError')
    fake.transaction.onabort?.()

    await expect(saving).rejects.toThrow('Write aborted')
    expect(fake.database.close).toHaveBeenCalledOnce()
  })

  it('rejects when the write transaction fails after its request succeeds', async () => {
    const fake = installIndexedDb()
    const saving = saveStoredPatchLibrary(emptyPatchLibrary(), null)

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.error = new DOMException('Commit failed', 'UnknownError')
    fake.transaction.onerror?.()

    await expect(saving).rejects.toThrow('Commit failed')
    expect(fake.database.close).toHaveBeenCalledOnce()
  })

  it('commits named banks to their independent object store', async () => {
    const fake = installIndexedDb()
    const snapshot = importVoices(emptyPatchLibrary(), 'A', makeDemoVoices())
    const bank = createNamedBank(snapshot, 'A', {
      description: 'Local snapshot',
      id: 'bank-1',
      name: 'My bank',
      now: '2026-08-13T12:00:00.000Z',
    })
    const saving = addStoredNamedBank(bank)

    await openDatabase(fake.openRequest)
    fake.writeRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    await expect(saving).resolves.toBe(true)
    expect(fake.database.transaction).toHaveBeenCalledWith('named-banks', 'readwrite', {
      durability: 'strict',
    })
    expect(fake.add).toHaveBeenCalledWith(bank)
  })
})

describe('loadStoredPatchLibrary voice data', () => {
  function version5Record(voices: Record<string, unknown>) {
    return {
      bankDescriptions: {},
      bankNames: {},
      effects: {},
      loadedBanks: ['A'],
      savedAt: '2026-09-13T12:00:00.000Z',
      version: 5,
      voices,
      workspaceBanks: ['A', 'B', 'C', 'D'],
    }
  }

  async function loadRecord(record: unknown) {
    const fake = installIndexedDb(record)
    const loading = loadStoredPatchLibrary()
    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()
    return { fake, loading }
  }

  it('treats undefined voice slots left by earlier moves as empty', async () => {
    const [voice] = makeDemoVoices()
    const { loading } = await loadRecord(
      version5Record({ 'bank-A-1': voice, 'bank-A-2': undefined }),
    )

    const loaded = await loading
    expect(loaded?.voices).toEqual({ 'bank-A-1': voice })
    expect(Object.keys(loaded?.effects ?? {})).toEqual(['bank-A-1'])
  })

  it('masks stored voice bytes above seven bits', async () => {
    const [voice] = makeDemoVoices()
    const data = voice.data.slice()
    data[0] |= 0x80
    const { loading } = await loadRecord(version5Record({ 'bank-A-1': { data, name: voice.name } }))

    const loaded = await loading
    expect(loaded?.voices['bank-A-1']).toEqual(voice)
  })

  it('classifies an unreadable voice as incompatible without changing the record', async () => {
    const { fake, loading } = await loadRecord(
      version5Record({ 'bank-A-1': { data: new Uint8Array(100), name: 'SHORT' } }),
    )

    await expect(loading).rejects.toMatchObject({ code: 'incompatible' })
    expect(fake.put).not.toHaveBeenCalled()
  })
})

describe('addStoredNamedBank', () => {
  function makeBank() {
    const snapshot = importVoices(emptyPatchLibrary(), 'A', makeDemoVoices())
    return createNamedBank(snapshot, 'A', {
      description: '',
      id: 'bank-1',
      name: 'Backed up',
      now: '2026-09-21T12:00:00.000Z',
    })
  }

  it('adds a saved bank without replacing a record', async () => {
    const fake = installIndexedDb()
    const bank = makeBank()
    const adding = addStoredNamedBank(bank)

    await openDatabase(fake.openRequest)
    fake.writeRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    await expect(adding).resolves.toBe(true)
    expect(fake.add).toHaveBeenCalledWith(bank)
    expect(fake.put).not.toHaveBeenCalled()
  })

  it('reports a saved bank whose id is already stored as not added', async () => {
    const fake = installIndexedDb()
    const adding = addStoredNamedBank(makeBank())

    await openDatabase(fake.openRequest)
    fake.writeRequest.error = new DOMException('Key already exists.', 'ConstraintError')
    fake.writeRequest.onerror?.()

    await expect(adding).resolves.toBe(false)
  })

  it('reports any other failure as a write failure', async () => {
    const fake = installIndexedDb()
    const adding = addStoredNamedBank(makeBank())

    await openDatabase(fake.openRequest)
    fake.writeRequest.error = new DOMException('Quota exceeded.', 'QuotaExceededError')
    fake.writeRequest.onerror?.()

    await expect(adding).rejects.toMatchObject({ code: 'write-failed' })
  })
})

describe('listStoredNamedBanks', () => {
  it('lists readable saved banks newest first and counts damaged ones without changing them', async () => {
    const snapshot = importVoices(emptyPatchLibrary(), 'A', makeDemoVoices())
    const older = createNamedBank(snapshot, 'A', {
      description: '',
      id: 'older',
      name: 'Older',
      now: '2026-08-01T12:00:00.000Z',
    })
    const newer = createNamedBank(snapshot, 'A', {
      description: '',
      id: 'newer',
      name: 'Newer',
      now: '2026-09-01T12:00:00.000Z',
    })
    const damaged = { ...older, id: 'damaged', slots: older.slots.slice(1) }
    const fake = installIndexedDb([older, damaged, newer])
    const listing = listStoredNamedBanks()

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    await expect(listing).resolves.toEqual({ banks: [newer, older], damagedCount: 1 })
    expect(fake.put).not.toHaveBeenCalled()
  })
  it('lists a version 1 saved bank, from before slots carried records, and a version 2 one', async () => {
    const voices = makeDemoVoices()
    const versionOne = {
      createdAt: '2026-08-01T12:00:00.000Z',
      description: '',
      id: 'version-1',
      name: 'Version 1',
      slots: voices.map((voice, index) => ({
        effects: makeDefaultFm1Effects(),
        slot: index + 1,
        voice,
      })),
      updatedAt: '2026-08-01T12:00:00.000Z',
      version: 1,
    }
    const record = Uint8Array.from({ length: 59 }, (_, index) => index)
    const versionTwo = {
      ...versionOne,
      id: 'version-2',
      slots: versionOne.slots.map((slot, index) => (index === 0 ? { ...slot, record } : slot)),
      updatedAt: '2026-10-03T12:00:00.000Z',
      version: 2,
    }
    const fake = installIndexedDb([versionOne, versionTwo])
    const listing = listStoredNamedBanks()

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    const { banks, damagedCount } = await listing
    expect(damagedCount).toBe(0)
    expect(banks.map(({ id }) => id)).toEqual(['version-2', 'version-1'])
    expect(banks[0].slots[0].record).toEqual(record)
  })

  it('lists a version 3 saved bank, with a Virtual Analog slot, exactly as stored', async () => {
    const voices = makeDemoVoices()
    const record = capturedVirtualAnalogRecord()
    const virtualAnalog = virtualAnalogVoiceBeyondDx7Ranges()
    const versionThree = {
      createdAt: '2026-10-07T12:00:00.000Z',
      description: 'Leads',
      id: 'version-3',
      name: 'Version 3',
      slots: voices.map((voice, index) =>
        index === 0
          ? { effects: makeDefaultFm1Effects(), record, slot: 1, virtualAnalog }
          : { effects: makeDefaultFm1Effects(), slot: index + 1, voice },
      ),
      updatedAt: '2026-10-07T12:00:00.000Z',
      version: 3,
    }
    const fake = installIndexedDb([versionThree])
    const listing = listStoredNamedBanks()

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    const { banks, damagedCount } = await listing
    expect(damagedCount).toBe(0)
    expect(banks).toEqual([versionThree])
    expect(banks[0].slots[0]).toMatchObject({ record, virtualAnalog })
  })

  it('lists a version 4 saved bank with an 8-Bit slot exactly as stored', async () => {
    const voices = makeDemoVoices()
    const record = capturedEightBitRecord()
    const eightBit = capturedEightBitVoice()
    const versionFour = {
      createdAt: '2026-10-10T12:00:00.000Z',
      description: 'Chiptune',
      id: 'version-4',
      name: 'Version 4',
      slots: voices.map((voice, index) =>
        index === 0
          ? { effects: makeDefaultFm1Effects(), eightBit, record, slot: 1 }
          : { effects: makeDefaultFm1Effects(), slot: index + 1, voice },
      ),
      updatedAt: '2026-10-10T12:00:00.000Z',
      version: 4,
    }
    const fake = installIndexedDb([versionFour])
    const listing = listStoredNamedBanks()

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    const { banks, damagedCount } = await listing
    expect(damagedCount).toBe(0)
    expect(banks).toEqual([versionFour])
    expect(banks[0].slots[0]).toMatchObject({ eightBit, record })
  })

  it('masks a saved voice byte above seven bits, as an earlier release could store', async () => {
    const voices = makeDemoVoices()
    const highBit = { ...voices[0], data: voices[0].data.slice() }
    highBit.data[3] = 0x80 | voices[0].data[3]
    const stored = {
      createdAt: '2026-08-01T12:00:00.000Z',
      description: '',
      id: 'unmasked',
      name: 'Unmasked',
      slots: voices.map((voice, index) => ({
        effects: makeDefaultFm1Effects(),
        slot: index + 1,
        voice: index === 0 ? highBit : voice,
      })),
      updatedAt: '2026-08-01T12:00:00.000Z',
      version: 1,
    }
    const fake = installIndexedDb([stored])
    const listing = listStoredNamedBanks()

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    const { banks, damagedCount } = await listing
    expect(damagedCount).toBe(0)
    const [slot] = banks[0].slots
    expect('voice' in slot && slot.voice.data).toEqual(voices[0].data)
    expect(fake.put).not.toHaveBeenCalled()
  })
})

// A workspace that cannot be opened must reject rather than resolve as missing: a missing workspace
// is replaced with factory patches and saved, which would overwrite the user's own.
describe('opening browser storage', () => {
  it('reports storage as unavailable when the browser has no IndexedDB', async () => {
    expect('indexedDB' in globalThis).toBe(false)

    await expect(loadStoredPatchLibrary()).rejects.toMatchObject({
      code: 'unavailable',
      technicalMessage: 'Browser storage is unavailable.',
    })
  })

  it('reports storage as unavailable when opening it throws', async () => {
    vi.stubGlobal('indexedDB', {
      open: () => {
        throw new DOMException('Storage is disabled.', 'SecurityError')
      },
    })

    await expect(loadStoredPatchLibrary()).rejects.toMatchObject({
      code: 'unavailable',
      technicalMessage: 'SecurityError: Storage is disabled.',
    })
  })

  it('reports storage as unavailable when the open request fails', async () => {
    const fake = installIndexedDb()
    const loading = loadStoredPatchLibrary()

    fake.openRequest.error = new DOMException('The database is damaged.', 'UnknownError')
    fake.openRequest.onerror?.()

    await expect(loading).rejects.toMatchObject({
      code: 'unavailable',
      technicalMessage: 'UnknownError: The database is damaged.',
    })
    expect(fake.database.transaction).not.toHaveBeenCalled()
  })

  it('reports storage as unavailable while another tab blocks the upgrade', async () => {
    const fake = installIndexedDb()
    const loading = loadStoredPatchLibrary()

    fake.openRequest.onblocked?.()

    await expect(loading).rejects.toMatchObject({
      code: 'unavailable',
      technicalMessage: 'Browser storage is blocked by another open tab.',
    })
  })

  it('reports a blocked upgrade without reading the error of a request still pending', async () => {
    const fake = installIndexedDb()
    // Browsers throw InvalidStateError from `error` until the request is done.
    Object.defineProperty(fake.openRequest, 'error', {
      get() {
        throw new DOMException('The request has not finished.', 'InvalidStateError')
      },
    })
    const loading = loadStoredPatchLibrary()

    fake.openRequest.onblocked?.()

    await expect(loading).rejects.toMatchObject({
      code: 'unavailable',
      technicalMessage: 'Browser storage is blocked by another open tab.',
    })
  })

  it('reports an upgrade the browser aborted before its event ran, without throwing', async () => {
    const fake = installIndexedDb()
    const loading = loadStoredPatchLibrary()

    // WebKit clears the result when it loses the database, with the upgrade event still queued.
    Object.assign(fake.openRequest, {
      error: new DOMException('The connection was lost.', 'AbortError'),
      result: undefined,
    })
    expect(() => fake.openRequest.onupgradeneeded?.()).not.toThrow()

    await expect(loading).rejects.toMatchObject({
      code: 'unavailable',
      technicalMessage: 'AbortError: The connection was lost.',
    })
    expect(fake.database.createObjectStore).not.toHaveBeenCalled()
  })

  it('closes a database that opens after it was reported blocked, without reading it', async () => {
    const fake = installIndexedDb({ version: 5 })
    const loading = loadStoredPatchLibrary()

    fake.openRequest.onblocked?.()
    await openDatabase(fake.openRequest)

    await expect(loading).rejects.toMatchObject({ code: 'unavailable' })
    expect(fake.database.close).toHaveBeenCalledOnce()
    expect(fake.database.transaction).not.toHaveBeenCalled()
  })

  it('reports a save as unavailable, not as a failed write, when storage cannot be opened', async () => {
    const fake = installIndexedDb()
    const saving = saveStoredPatchLibrary(emptyPatchLibrary(), null)

    fake.openRequest.onblocked?.()

    await expect(saving).rejects.toMatchObject({ code: 'unavailable' })
    expect(fake.put).not.toHaveBeenCalled()
  })

  it('closes the database and reports a read failure when a read cannot start', async () => {
    const fake = installIndexedDb()
    fake.database.transaction.mockImplementation(() => {
      throw new DOMException('The store is missing.', 'NotFoundError')
    })
    const loading = loadStoredPatchLibrary()

    await openDatabase(fake.openRequest)

    await expect(loading).rejects.toMatchObject({
      code: 'read-failed',
      technicalMessage: 'NotFoundError: The store is missing.',
    })
    expect(fake.database.close).toHaveBeenCalledOnce()
  })

  it('closes the database and reports a write failure when a write cannot start', async () => {
    const fake = installIndexedDb()
    fake.database.transaction.mockImplementation(() => {
      throw new DOMException('The store is missing.', 'NotFoundError')
    })
    const saving = saveStoredPatchLibrary(emptyPatchLibrary(), null)

    await openDatabase(fake.openRequest)

    await expect(saving).rejects.toMatchObject({ code: 'write-failed' })
    expect(fake.database.close).toHaveBeenCalledOnce()
    expect(fake.put).not.toHaveBeenCalled()
  })
})

describe('loadStoredPatchLibrary workspace bank list', () => {
  /** A saved workspace holding one of the user's own patches, with the bank list given. */
  function workspaceRecord(version: 4 | 5, workspaceBanks: unknown[]) {
    return {
      bankNames: {},
      effects: {},
      loadedBanks: ['A'],
      savedAt: '2026-08-17T08:00:00.000Z',
      version,
      voices: { 'bank-A-1': { data: new Uint8Array(128), name: 'MINE' } },
      workspaceBanks,
      ...(version === 5 ? { bankDescriptions: {} } : {}),
    }
  }

  async function loadRecord(record: unknown) {
    const fake = installIndexedDb(record)
    const loading = loadStoredPatchLibrary()

    await openDatabase(fake.openRequest)
    fake.readRequest.onsuccess?.()
    fake.transaction.oncomplete?.()

    return { fake, loading }
  }

  it('classifies a workspace with no banks as incompatible without changing it', async () => {
    for (const version of [4, 5] as const) {
      const { fake, loading } = await loadRecord(workspaceRecord(version, []))

      await expect(loading).rejects.toMatchObject({
        code: 'incompatible',
        technicalMessage: 'The saved patch library has an invalid workspace bank list.',
      })
      expect(fake.put).not.toHaveBeenCalled()
    }
  })

  it('classifies a workspace whose bank ids are all unreadable as incompatible', async () => {
    const { fake, loading } = await loadRecord(workspaceRecord(5, ['a', '?', 'AB', 7, null]))

    await expect(loading).rejects.toMatchObject({
      code: 'incompatible',
      technicalMessage: 'The saved patch library has an invalid workspace bank list.',
    })
    expect(fake.put).not.toHaveBeenCalled()
  })

  it('classifies a workspace with more banks than the library holds as incompatible', async () => {
    const { fake, loading } = await loadRecord(workspaceRecord(5, 'ABCDEFGHIJK'.split('')))

    await expect(loading).rejects.toMatchObject({
      code: 'incompatible',
      technicalMessage: 'The saved patch library has an invalid workspace bank list.',
    })
    expect(fake.put).not.toHaveBeenCalled()
  })

  it('loads a full workspace whose bank list repeats a bank, counting the bank once', async () => {
    const { loading } = await loadRecord(workspaceRecord(5, [...'ABCDEFGHIJ'.split(''), 'A']))

    await expect(loading).resolves.toMatchObject({ workspaceBanks: 'ABCDEFGHIJ'.split('') })
  })

  it('keeps the readable banks when only some of the ids are unreadable or repeated', async () => {
    const { loading } = await loadRecord(workspaceRecord(5, ['A', '?', 'A', 'B']))

    await expect(loading).resolves.toMatchObject({
      voices: { 'bank-A-1': { name: 'MINE' } },
      workspaceBanks: ['A', 'B'],
    })
  })
})

describe('saveStoredPatchLibrary across two tabs', () => {
  /** Puts a record straight into storage, as another tab or release would have written it. */
  async function putRecord(record: Record<string, unknown>) {
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('fm1-librarian', 3)
      request.onupgradeneeded = () => {
        request.result.createObjectStore('library')
        request.result.createObjectStore('named-banks', { keyPath: 'id' })
        request.result.createObjectStore('fx-presets', { keyPath: 'id' })
      }
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(new Error('open failed'))
    })
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction('library', 'readwrite')
      transaction.objectStore('library').put(record, 'current')
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(new Error('put failed'))
    })
    database.close()
  }

  function renamed(name: string) {
    return { ...emptyPatchLibrary(), bankNames: { A: name } }
  }

  it('refuses a stale tab’s save and keeps the other tab’s work', async () => {
    installFakeIndexedDb()
    const first = await saveStoredPatchLibrary(renamed('Start'), null)
    const tabA = (await loadStoredPatchLibrary())!.savedAt
    const tabB = (await loadStoredPatchLibrary())!.savedAt
    expect(tabA).toBe(first)

    await saveStoredPatchLibrary(renamed('Tab A'), tabA)

    await expect(saveStoredPatchLibrary(renamed('Tab B'), tabB)).rejects.toMatchObject({
      code: 'conflict',
      name: 'PatchLibraryStorageError',
    })
    expect((await loadStoredPatchLibrary())?.bankNames).toEqual({ A: 'Tab A' })
  })

  it('accepts consecutive saves from one tab, each changing the revision', async () => {
    installFakeIndexedDb()
    let revision = await saveStoredPatchLibrary(renamed('One'), null)
    const revisions = [revision]
    for (const name of ['Two', 'Three', 'Four']) {
      revision = await saveStoredPatchLibrary(renamed(name), revision)
      revisions.push(revision)
    }

    expect(new Set(revisions).size).toBe(4)
    expect((await loadStoredPatchLibrary())?.bankNames).toEqual({ A: 'Four' })
  })

  it('refuses a first save when another tab saved the missing workspace first', async () => {
    installFakeIndexedDb()
    await saveStoredPatchLibrary(renamed('Other tab'), null)

    await expect(saveStoredPatchLibrary(renamed('Mine'), null)).rejects.toMatchObject({
      code: 'conflict',
    })
  })

  it('saves over a legacy record that has no savedAt', async () => {
    installFakeIndexedDb()
    await putRecord({
      loadedBanks: [],
      version: 1,
      voices: { 'bank-A-1': { data: new Uint8Array(128), name: 'OLD' } },
    })
    const loaded = await loadStoredPatchLibrary()

    const saved = await saveStoredPatchLibrary(renamed('Upgraded'), loaded!.savedAt)

    expect(saved).toEqual(expect.any(String))
    expect((await loadStoredPatchLibrary())?.bankNames).toEqual({ A: 'Upgraded' })
  })

  it('refuses to write over a record from a newer release', async () => {
    installFakeIndexedDb()
    const revision = await saveStoredPatchLibrary(renamed('Mine'), null)
    await putRecord({ loadedBanks: [], savedAt: revision, version: 10, voices: {} })

    await expect(saveStoredPatchLibrary(renamed('Older'), revision)).rejects.toMatchObject({
      code: 'conflict',
    })
  })
})

describe('saved-bank stale-tab protection', () => {
  const now = '2026-11-07T12:00:00.000Z'
  function makeBank() {
    return createNamedBank(importVoices(emptyPatchLibrary(), 'A', makeDemoVoices()), 'A', {
      id: 'shared-bank',
      name: 'Original',
      description: 'Original description',
      now,
    })
  }

  it('preserves the first tab’s metadata when a stale second tab saves in the same millisecond', async () => {
    installFakeIndexedDb()
    await saveStoredNamedBank(makeBank(), null)
    const first = (await listStoredNamedBanks()).banks[0]
    const second = (await listStoredNamedBanks()).banks[0]
    await saveStoredNamedBank(renameNamedBank(first, 'First tab', first.description, now), first)
    await expect(
      saveStoredNamedBank(
        renameNamedBank(second, second.name, 'Second tab description', now),
        second,
      ),
    ).rejects.toMatchObject({ code: 'conflict' })
    expect((await listStoredNamedBanks()).banks[0].name).toBe('First tab')
  })

  it('does not resurrect a bank deleted after another tab loaded it', async () => {
    installFakeIndexedDb()
    await saveStoredNamedBank(makeBank(), null)
    const stale = (await listStoredNamedBanks()).banks[0]
    await deleteStoredNamedBank(stale)
    await expect(
      saveStoredNamedBank(renameNamedBank(stale, 'Resurrected', stale.description, now), stale),
    ).rejects.toMatchObject({ code: 'conflict' })
    expect((await listStoredNamedBanks()).banks).toHaveLength(0)
  })

  it('refuses a stale delete after a same-millisecond update', async () => {
    installFakeIndexedDb()
    const original = makeBank()
    await saveStoredNamedBank(original, null)
    const updated = renameNamedBank(original, 'First tab', 'New description', now)
    await saveStoredNamedBank(updated, original)
    await expect(deleteStoredNamedBank(original)).rejects.toMatchObject({ code: 'conflict' })
    expect((await listStoredNamedBanks()).banks).toEqual([updated])
  })

  it('refuses a delete when the bank is already missing', async () => {
    installFakeIndexedDb()
    const original = makeBank()
    await saveStoredNamedBank(original, null)
    await deleteStoredNamedBank(original)
    await expect(deleteStoredNamedBank(original)).rejects.toMatchObject({ code: 'conflict' })
    expect((await listStoredNamedBanks()).banks).toEqual([])
  })

  it('refuses an ID collision on creation without replacing the existing bank', async () => {
    installFakeIndexedDb()
    const original = makeBank()
    await saveStoredNamedBank(original, null)
    await expect(
      saveStoredNamedBank({ ...original, name: 'Collision' }, null),
    ).rejects.toMatchObject({ code: 'conflict' })
    expect((await listStoredNamedBanks()).banks).toEqual([original])
  })

  it.each([
    ['damaged', { slots: [] }],
    ['future-version', { version: 99 }],
  ])(
    'keeps a %s record unchanged when a stale tab updates or deletes it',
    async (_label, change) => {
      installFakeIndexedDb()
      const original = makeBank()
      const unreadable = { ...original, ...change }
      await runTransaction('named-banks', 'readwrite', (store) => store.put(unreadable))
      await expect(
        saveStoredNamedBank({ ...original, name: 'Stale edit' }, original),
      ).rejects.toMatchObject({ code: 'conflict' })
      await expect(deleteStoredNamedBank(original)).rejects.toMatchObject({ code: 'conflict' })
      await expect(saveStoredNamedBank(original, null)).rejects.toMatchObject({ code: 'conflict' })
      expect(
        await runTransaction('named-banks', 'readonly', (store) => store.get(original.id)),
      ).toEqual(unreadable)
    },
  )

  it.each([1, 2, 3, 4] as const)(
    'updates and deletes a bank stored by version %s',
    async (version) => {
      installFakeIndexedDb()
      const original = { ...makeBank(), version }
      await runTransaction('named-banks', 'readwrite', (store) => store.put(original))
      const loaded = (await listStoredNamedBanks()).banks[0]
      const updated = renameNamedBank(loaded, 'Updated legacy bank', '', now)
      await saveStoredNamedBank(updated, loaded)
      expect((await listStoredNamedBanks()).banks).toEqual([updated])
      await deleteStoredNamedBank(updated)
      expect((await listStoredNamedBanks()).banks).toEqual([])
    },
  )

  it('compares a legacy high-bit voice as it was normalised on read', async () => {
    installFakeIndexedDb()
    const original = makeBank()
    const slot = original.slots[0]
    if (!('voice' in slot)) throw new Error('Expected a DX7 fixture')
    slot.voice.data[3] = 128
    await runTransaction('named-banks', 'readwrite', (store) => store.put(original))
    const loaded = (await listStoredNamedBanks()).banks[0]
    const updated = renameNamedBank(loaded, 'Updated', '', now)
    await saveStoredNamedBank(updated, loaded)
    expect((await listStoredNamedBanks()).banks).toEqual([updated])
  })

  it('allows only one of two competing updates of the same expected record', async () => {
    installFakeIndexedDb()
    const original = makeBank()
    await saveStoredNamedBank(original, null)
    const updated = { ...original, name: 'First tab' }
    const first = saveStoredNamedBank(updated, original)
    const second = saveStoredNamedBank({ ...original, name: 'Second tab' }, original)
    const results = await Promise.allSettled([first, second])
    expect(results[0].status).toBe('fulfilled')
    expect(results[1]).toMatchObject({ status: 'rejected', reason: { code: 'conflict' } })
    expect((await listStoredNamedBanks()).banks).toEqual([updated])
  })

  it.each([
    {
      name: 'name',
      change: (bank: NamedBank) => {
        bank.name = 'Changed'
      },
    },
    {
      name: 'description',
      change: (bank: NamedBank) => {
        bank.description = 'Changed'
      },
    },
    {
      name: 'creation time',
      change: (bank: NamedBank) => {
        bank.createdAt = '2026-11-08T12:00:00.000Z'
      },
    },
    {
      name: 'update time',
      change: (bank: NamedBank) => {
        bank.updatedAt = '2026-11-08T12:00:00.000Z'
      },
    },
    {
      name: 'version',
      change: (bank: NamedBank) => {
        bank.version = 3
      },
    },
    {
      name: 'effect bytes',
      change: (bank: NamedBank) => {
        bank.slots[0].effects[1] = 1
      },
    },
    {
      name: 'record bytes',
      change: (bank: NamedBank) => {
        bank.slots[0].record![0] = 1
      },
    },
    {
      name: 'record presence',
      change: (bank: NamedBank) => {
        const slot = bank.slots[0]
        if (!('voice' in slot)) throw new Error('Expected DX7 fixture')
        delete slot.record
      },
    },
    {
      name: 'DX7 bytes',
      change: (bank: NamedBank) => {
        const slot = bank.slots[0]
        if (!('voice' in slot)) throw new Error('Expected DX7 fixture')
        slot.voice.data[0] = 1
      },
    },
    {
      name: 'voice name',
      change: (bank: NamedBank) => {
        const slot = bank.slots[0]
        if (!('voice' in slot)) throw new Error('Expected DX7 fixture')
        slot.voice.name = 'Changed'
      },
    },
    {
      name: 'engine',
      change: (bank: NamedBank) => {
        bank.slots[0] = {
          effects: makeDefaultFm1Effects(),
          record: capturedVirtualAnalogRecord(),
          slot: 1,
          virtualAnalog: virtualAnalogVoiceBeyondDx7Ranges(),
        }
      },
    },
  ])('refuses update and delete after another tab changes $name', async ({ change }) => {
    installFakeIndexedDb()
    const original = makeBank()
    original.slots[0].record = new Uint8Array(59)
    await saveStoredNamedBank(original, null)
    const changed = (await listStoredNamedBanks()).banks[0]
    change(changed)
    await runTransaction('named-banks', 'readwrite', (store) => store.put(changed))
    await expect(
      saveStoredNamedBank({ ...original, description: 'Stale edit' }, original),
    ).rejects.toMatchObject({ code: 'conflict' })
    await expect(deleteStoredNamedBank(original)).rejects.toMatchObject({ code: 'conflict' })
    expect((await listStoredNamedBanks()).banks).toEqual([changed])
  })

  it.each([
    {
      name: 'Virtual Analog',
      slot: {
        effects: makeDefaultFm1Effects(),
        record: capturedVirtualAnalogRecord(),
        slot: 1,
        virtualAnalog: virtualAnalogVoiceBeyondDx7Ranges(),
      },
      changed: {
        effects: makeDefaultFm1Effects(),
        record: capturedVirtualAnalogRecord(),
        slot: 1,
        virtualAnalog: new Uint8Array(128),
      },
    },
    {
      name: '8-Bit',
      slot: {
        effects: makeDefaultFm1Effects(),
        record: capturedEightBitRecord(),
        slot: 1,
        eightBit: capturedEightBitVoice(),
      },
      changed: {
        effects: makeDefaultFm1Effects(),
        record: capturedEightBitRecord(),
        slot: 1,
        eightBit: new Uint8Array(128),
      },
    },
  ])(
    'compares all $name voice bytes before updating or deleting',
    async ({ slot, changed: changedSlot }) => {
      installFakeIndexedDb()
      const original = makeBank()
      original.slots[0] = slot
      await saveStoredNamedBank(original, null)
      const changed = { ...original, slots: [changedSlot, ...original.slots.slice(1)] }
      await saveStoredNamedBank(changed, original)
      await expect(
        saveStoredNamedBank({ ...original, name: 'Stale edit' }, original),
      ).rejects.toMatchObject({ code: 'conflict' })
      await expect(deleteStoredNamedBank(original)).rejects.toMatchObject({ code: 'conflict' })
      expect((await listStoredNamedBanks()).banks).toEqual([changed])
    },
  )

  it('matches the full record independently of object property order', async () => {
    installFakeIndexedDb()
    const original = makeBank()
    const reordered = {
      version: original.version,
      updatedAt: original.updatedAt,
      slots: original.slots,
      name: original.name,
      id: original.id,
      description: original.description,
      createdAt: original.createdAt,
    }
    await runTransaction('named-banks', 'readwrite', (store) => store.put(reordered))
    const updated = renameNamedBank(original, 'Updated', '', now)
    await saveStoredNamedBank(updated, original)
    expect((await listStoredNamedBanks()).banks).toEqual([updated])
  })

  it('distinguishes VA from 8-Bit even when all their voice and record bytes match', async () => {
    installFakeIndexedDb()
    const original = makeBank()
    original.slots[0] = {
      effects: new Uint8Array(24),
      record: new Uint8Array(59),
      slot: 1,
      virtualAnalog: new Uint8Array(128),
    }
    await saveStoredNamedBank(original, null)
    const changed = {
      ...original,
      slots: [
        {
          effects: new Uint8Array(24),
          record: new Uint8Array(59),
          slot: 1,
          eightBit: new Uint8Array(128),
        },
        ...original.slots.slice(1),
      ],
    }
    await saveStoredNamedBank(changed, original)
    await expect(deleteStoredNamedBank(original)).rejects.toMatchObject({ code: 'conflict' })
    expect((await listStoredNamedBanks()).banks).toEqual([changed])
  })
})
