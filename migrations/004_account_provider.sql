ALTER TABLE public."account"
  ALTER COLUMN "providerId" SET DEFAULT 'credential',
  ADD CONSTRAINT account_provider_allowed CHECK ("providerId" = 'credential');
