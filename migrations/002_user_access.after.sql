-- Database defaults also apply to accounts created directly in DBeaver.
UPDATE "user" SET active = false WHERE active IS NULL;
UPDATE "user" SET role = 'operador' WHERE role IS NULL;
ALTER TABLE "user" ALTER COLUMN active SET DEFAULT false;
ALTER TABLE "user" ALTER COLUMN active SET NOT NULL;
ALTER TABLE "user" ALTER COLUMN role SET DEFAULT 'operador';
ALTER TABLE "user" ALTER COLUMN role SET NOT NULL;
ALTER TABLE "user" ADD CONSTRAINT user_role_allowed
  CHECK (role IN ('administrador', 'operador'));

-- Revocation works even when active/role is changed directly in the database.
CREATE FUNCTION revoke_user_sessions_on_access_change() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.active IS DISTINCT FROM OLD.active OR NEW.role IS DISTINCT FROM OLD.role THEN
    DELETE FROM "session" WHERE "userId" = NEW.id;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER user_access_changed
AFTER UPDATE OF active, role ON "user"
FOR EACH ROW EXECUTE FUNCTION revoke_user_sessions_on_access_change();
