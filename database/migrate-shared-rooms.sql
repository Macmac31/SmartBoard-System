-- Upgrade an EXISTING SmartBoard database for "My profile" (contact info + profile pictures).
-- Run each statement once. "Duplicate column name" means that part was already done.
ALTER TABLE users ADD COLUMN phone VARCHAR(40) NULL;
ALTER TABLE users ADD COLUMN email VARCHAR(120) NULL;
CREATE TABLE IF NOT EXISTS user_avatars (
  user_id     INT NOT NULL PRIMARY KEY,
  image       MEDIUMTEXT NOT NULL,
  updated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;