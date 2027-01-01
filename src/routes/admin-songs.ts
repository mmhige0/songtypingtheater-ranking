import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/d1'
import { Hono } from 'hono'
import { isDuplicateKeyError } from '../db/errors'
import { songs } from '../db/schema'
import { requireAdminKey } from '../lib/admin-auth'
import { expectExactObject, invalidRequest, readJsonBody } from '../lib/http'
import { isValidGameSongId, isValidLevel, isValidOriginalSongId, toLevelSortValue } from '../lib/song'
import { isValidText } from '../lib/text'

type SongInput = { title: string; artist: string | null; level: string | null; originalSongId?: string | null }

const parseSongInput = (body: unknown): SongInput => {
  const { title, artist, level, originalSongId } = expectExactObject(body, ['title', 'artist', 'level'], ['originalSongId'])
  if (!isValidText(title, 1, 200)) throw invalidRequest('titleは制御文字を含まない1〜200文字の文字列にしてください')
  if (artist !== null && !isValidText(artist, 1, 200)) {
    throw invalidRequest('artistは制御文字を含まない1〜200文字の文字列またはnullにしてください')
  }
  if (level !== null && (typeof level !== 'string' || !isValidLevel(level))) {
    throw invalidRequest('levelは「5」「5+」「5-」の形式、「-」「?」、またはnullにしてください')
  }
  if (originalSongId !== undefined && originalSongId !== null &&
    (typeof originalSongId !== 'string' || !isValidOriginalSongId(originalSongId))) {
    throw invalidRequest('originalSongIdは数字3桁の文字列またはnullにしてください')
  }
  return { title, artist, level, ...(originalSongId === undefined ? {} : { originalSongId }) }
}

export const adminSongs = new Hono<{ Bindings: Env }>()

adminSongs.use('*', requireAdminKey)

adminSongs.put('/:gameSongId', async (c) => {
  const gameSongId = c.req.param('gameSongId')
  if (!isValidGameSongId(gameSongId)) throw invalidRequest('gameSongIdは数字3〜8桁にしてください（000は不可）')
  const input = parseSongInput(await readJsonBody(c))

  const db = drizzle(c.env.DB)
  const now = new Date().toISOString()
  const values = { ...input, levelSortValue: toLevelSortValue(input.level), updatedAt: now }
  const findExisting = () => db.select().from(songs).where(eq(songs.gameSongId, gameSongId)).get()
  const respond = (status: 'created' | 'updated' | 'unchanged', originalSongId: string | null) => {
    c.header('Cache-Control', 'no-store')
    return c.json({ status, song: { gameSongId, ...input, originalSongId } }, status === 'created' ? 201 : 200)
  }

  let existing = await findExisting()
  if (!existing) {
    try {
      await db.insert(songs).values({ ...values, gameSongId, status: 'approved', createdAt: now })
      return respond('created', input.originalSongId ?? null)
    } catch (error) {
      // 同時登録で先に作成された場合は、既存行への更新として処理する
      const duplicateOriginal = isDuplicateKeyError(error, 'song.original_song_id')
      if (!duplicateOriginal && !isDuplicateKeyError(error, 'song.game_song_id')) throw error
      existing = await findExisting()
      if (!existing) {
        if (duplicateOriginal) throw invalidRequest('originalSongIdは既に登録されています')
        throw error
      }
    }
  }

  const originalSongId = input.originalSongId === undefined ? existing.originalSongId : input.originalSongId
  if (existing.title === input.title && existing.artist === input.artist && existing.level === input.level &&
      existing.originalSongId === originalSongId) {
    return respond('unchanged', originalSongId)
  }
  // 内部ID・gameSongId・statusは変更しない
  try {
    await db.update(songs).set(values).where(eq(songs.id, existing.id))
  } catch (error) {
    if (isDuplicateKeyError(error, 'song.original_song_id')) throw invalidRequest('originalSongIdは既に登録されています')
    throw error
  }
  return respond('updated', originalSongId)
})
