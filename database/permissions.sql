USE dicicdi_conference;

CREATE ROLE IF NOT EXISTS 'conference_app_role';
CREATE ROLE IF NOT EXISTS 'conference_readonly_role';
CREATE ROLE IF NOT EXISTS 'conference_admin_role';

GRANT SELECT, INSERT, UPDATE, DELETE
ON dicicdi_conference.*
TO 'conference_app_role';

GRANT SELECT
ON dicicdi_conference.*
TO 'conference_readonly_role';

GRANT ALL PRIVILEGES
ON dicicdi_conference.*
TO 'conference_admin_role';


GRANT 'conference_app_role' TO 'conference_app'@'%';


SET DEFAULT ROLE 'conference_app_role'
TO 'conference_app'@'%';
