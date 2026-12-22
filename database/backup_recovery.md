# Database Backup and Recovery

## 1. Backup

Regular database backups are required to protect conference data.

The following command can be used to create a full database backup:

```bash
mysqldump -u USERNAME -p \
    --single-transaction \
    --routines \
    --triggers \
    --events \
    DATABASE_NAME > backup.sql
```

## 2. Recovery

To restore a database from a backup:

```bash
mysql -u USERNAME -p DATABASE_NAME < backup.sql
```

## 3. Backup Policy

- Perform daily database backups.
- Keep at least 7 daily backup copies.
- Store backups separately from the application server.
- Restrict access to backup files.
- Encrypt backups containing sensitive information.
- Test the recovery process periodically.

## 4. Security

- Never commit database backup files to GitHub.
- Never store database passwords in the repository.
- Only authorized administrators should perform recovery operations.
