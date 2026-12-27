-- Menu review runs in the same restricted api_user transaction as publication.
GRANT SELECT, INSERT, UPDATE ON "business_facts" TO api_user;
GRANT SELECT, INSERT ON "source_references" TO api_user;
