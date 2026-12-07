-- Migration: Add internal_notes column to country_relationships
ALTER TABLE country_relationships
  ADD COLUMN IF NOT EXISTS internal_notes TEXT;
