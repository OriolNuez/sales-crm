-- Migration: Add account_id to todos table
-- Date: 2026-04-27

-- Add account_id column to todos table
ALTER TABLE todos 
ADD COLUMN IF NOT EXISTS account_id INTEGER REFERENCES accounts(id) ON DELETE SET NULL;

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_todos_account_id ON todos(account_id);

-- Add comment
COMMENT ON COLUMN todos.account_id IS 'Foreign key to accounts table - links TODO to an account';

-- Made with Bob
