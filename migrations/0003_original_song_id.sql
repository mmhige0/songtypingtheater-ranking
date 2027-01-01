-- 既存のsong.idと外部キーを維持するため、テーブルの再作成は行わない。
ALTER TABLE `song` ADD COLUMN `original_song_id` text CONSTRAINT "song_original_song_id_check" CHECK("original_song_id" GLOB '[0-9][0-9][0-9]');
--> statement-breakpoint
CREATE UNIQUE INDEX `song_original_song_id_unique` ON `song` (`original_song_id`);
