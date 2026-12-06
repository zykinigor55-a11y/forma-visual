# FORMA Cloud v2 · Google Drive

No Cloudflare R2 account or payment card is needed for this integration. Google storage quota is shared with Gmail and Photos.

## Manual mode, no OAuth configuration
In FORMA, Project → Моё облако → Скачать полный проект (.forma). Upload it to your private FORMA CLOUD folder on Google Drive. Restore via the existing .forma file picker, after downloading the file from Drive. The application does not automatically read the user's manual Drive folder.

## Direct upload (optional)
1. Create a Google Cloud project, enable Google Drive API, configure the OAuth consent screen and add your own Google account as a test user if needed. No service account or client secret is used in the browser.
2. Create OAuth client ID, type Web application. Authorized JavaScript origin: https://zykinigor55-a11y.github.io (no path). For other origins configure separately.
3. Enter the public OAuth Client ID in FORMA → Моё облако → Прямое подключение Google Drive. Sign in through Google, grant drive.file access only. Token is held in memory and never written to localStorage or GitHub.
4. Save a copy. App creates a separate private folder FORMA CLOUD · Приложение and versioned .forma files. It lists only copies tagged for this project; manual files are opened via local file picker. No files are shared or deleted automatically.

Test upload and restore with a noncritical project before relying on direct sync. OAuth credentials and real browser upload have not been provisioned/tested here. Background sync, gallery, server-side 3D capture and remote AI execution are not implemented. R2 setup is retained in repository as unused alternative. Existing renderer and scene code unchanged.
