-- Upgrade an EXISTING SmartBoard database so a room can hold several people.
-- MySQL Workbench: connect to your database, select it (double-click it in the left list), open this file and click the lightning bolt.
-- Safe to run once. If it says "Duplicate column name", the upgrade was already done.
-- Existing rooms stay exactly as they were: 1 bed, rent per person.
ALTER TABLE rooms
  ADD COLUMN capacity  TINYINT UNSIGNED NOT NULL DEFAULT 1,
  ADD COLUMN rent_mode ENUM('person','room') NOT NULL DEFAULT 'person';
