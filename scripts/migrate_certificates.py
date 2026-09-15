"""
Migrate certificates:
1) Ensure Cloudinary folders: certificates / official certificates
2) Move existing certificate assets into that folder
3) Update certificate URLs in Supabase
4) Export certificate info to Google Sheet / Excel (Drive)

Usage:
  1. Copy .env.example → .env and fill credentials
  2. pip install -r requirements.txt
  3. python migrate_certificates.py
"""

from __future__ import annotations

import os
import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.parse import unquote, urlparse

import cloudinary
import cloudinary.api
import cloudinary.uploader
from dotenv import load_dotenv
from openpyxl import Workbook
from supabase import Client, create_client

load_dotenv()

# ---------------------------------------------------------------------------
# Config
# ---------------------------------------------------------------------------

CLOUD_NAME = os.getenv("CLOUDINARY_CLOUD_NAME", "").strip()
CLOUD_API_KEY = os.getenv("CLOUDINARY_API_KEY", "").strip()
CLOUD_API_SECRET = os.getenv("CLOUDINARY_API_SECRET", "").strip()

SUPABASE_URL = os.getenv("SUPABASE_URL", "").strip()
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()
DATABASE_URL = os.getenv("DATABASE_URL", "").strip()
SUPABASE_TABLE = os.getenv("SUPABASE_TABLE", "OfficialCertificate").strip()
SUPABASE_ID_COLUMN = os.getenv("SUPABASE_ID_COLUMN", "id").strip()
SUPABASE_URL_COLUMN = os.getenv("SUPABASE_URL_COLUMN", "fileUrl").strip()
SUPABASE_EXPORT_COLUMNS = [
    c.strip()
    for c in os.getenv(
        "SUPABASE_EXPORT_COLUMNS",
        "id,levelNumber,certificateName,isVerified,expiryDate,userId,"
        "sportId,officialTypeId,fileUrl,admin_notes,follow_up",
    ).split(",")
    if c.strip()
]

TARGET_FOLDER = os.getenv(
    "CLOUDINARY_TARGET_FOLDER", "certificates/official certificates"
).strip().strip("/")

GOOGLE_SHEET_ID = os.getenv("GOOGLE_SHEET_ID", "").strip()
GOOGLE_SHEET_TAB = os.getenv("GOOGLE_SHEET_TAB", "Certificates").strip()
GOOGLE_SA_JSON = os.getenv(
    "GOOGLE_SERVICE_ACCOUNT_JSON", "./google-service-account.json"
).strip()
WRITE_LOCAL_XLSX = os.getenv("WRITE_LOCAL_XLSX", "true").lower() in {
    "1",
    "true",
    "yes",
}
LOCAL_XLSX_PATH = os.getenv("LOCAL_XLSX_PATH", "./certificates_export.xlsx").strip()
GOOGLE_DRIVE_FOLDER_ID = os.getenv("GOOGLE_DRIVE_FOLDER_ID", "").strip()

DRY_RUN = os.getenv("DRY_RUN", "true").lower() in {"1", "true", "yes"}

# Match delivery URLs like:
# https://res.cloudinary.com/<cloud>/image/upload/v123/.../file.png
CLOUDINARY_URL_RE = re.compile(
    r"^https?://res\.cloudinary\.com/(?P<cloud>[^/]+)/(?P<resource_type>image|raw|video)/upload/"
    r"(?:(?P<transforms>[^/]+)/)?v(?P<version>\d+)/(?P<public_id>.+?)(?:\.(?P<format>[a-zA-Z0-9]+))?$"
)


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def require_env() -> None:
    missing = []
    if not CLOUD_NAME:
        missing.append("CLOUDINARY_CLOUD_NAME")
    if not CLOUD_API_KEY:
        missing.append("CLOUDINARY_API_KEY")
    if not CLOUD_API_SECRET:
        missing.append("CLOUDINARY_API_SECRET")
    if not DATABASE_URL:
        if not SUPABASE_URL:
            missing.append("SUPABASE_URL")
        if not SUPABASE_KEY:
            missing.append("SUPABASE_SERVICE_ROLE_KEY (or set DATABASE_URL)")
    if missing:
        print("Missing required env vars:")
        for name in missing:
            print(f"  - {name}")
        print("\nCopy .env.example to .env and fill in values.")
        sys.exit(1)


def log(msg: str) -> None:
    prefix = "[DRY RUN] " if DRY_RUN else ""
    print(f"{prefix}{msg}")


def parse_cloudinary_url(url: str) -> dict[str, str] | None:
    if not url or not isinstance(url, str):
        return None
    url = url.strip()
    m = CLOUDINARY_URL_RE.match(url)
    if not m:
        # Fallback: try extracting public_id after /upload/
        try:
            path = unquote(urlparse(url).path)
            if "/upload/" not in path:
                return None
            after = path.split("/upload/", 1)[1]
            parts = after.split("/")
            # Drop transformation segment(s) and version
            while parts and not parts[0].startswith("v") and "," in parts[0]:
                parts.pop(0)
            if parts and re.fullmatch(r"v\d+", parts[0]):
                parts.pop(0)
            if not parts:
                return None
            full = "/".join(parts)
            public_id, ext = os.path.splitext(full)
            return {
                "cloud": CLOUD_NAME,
                "resource_type": "image",
                "public_id": public_id,
                "format": ext.lstrip(".") if ext else "",
            }
        except Exception:
            return None

    data = m.groupdict()
    public_id = unquote(data["public_id"])
    # If format captured separately, public_id has no extension already
    return {
        "cloud": data["cloud"],
        "resource_type": data["resource_type"],
        "public_id": public_id,
        "format": data.get("format") or "",
        "version": data.get("version") or "",
    }


def build_delivery_url(
    public_id: str,
    resource_type: str = "image",
    fmt: str = "png",
    version: str | int | None = None,
) -> str:
    version_part = f"v{version}/" if version else ""
    ext = f".{fmt}" if fmt else ""
    return (
        f"https://res.cloudinary.com/{CLOUD_NAME}/{resource_type}/upload/"
        f"{version_part}{public_id}{ext}"
    )


def filename_from_public_id(public_id: str) -> str:
    return public_id.rstrip("/").split("/")[-1]


def new_public_id_for(old_public_id: str) -> str:
    name = filename_from_public_id(old_public_id)
    return f"{TARGET_FOLDER}/{name}"


# ---------------------------------------------------------------------------
# Cloudinary
# ---------------------------------------------------------------------------

def init_cloudinary() -> None:
    cloudinary.config(
        cloud_name=CLOUD_NAME,
        api_key=CLOUD_API_KEY,
        api_secret=CLOUD_API_SECRET,
        secure=True,
    )


def ensure_folders() -> None:
    """Create certificates and certificates/official certificates if missing."""
    parts = TARGET_FOLDER.split("/")
    path = ""
    for part in parts:
        path = f"{path}/{part}" if path else part
        log(f"Ensuring Cloudinary folder: {path}")
        if DRY_RUN:
            continue
        try:
            cloudinary.api.create_folder(path)
            log(f"  Created: {path}")
        except Exception as exc:
            # Already exists is fine
            msg = str(exc).lower()
            if "already" in msg or "exists" in msg or "400" in msg:
                log(f"  Exists (or skipped): {path}")
            else:
                # create_folder may 400 if exists — keep going
                log(f"  Note for {path}: {exc}")


def list_certificate_resources() -> list[dict[str, Any]]:
    """
    Find assets that look like certificates:
    - public_id starts with certificate-
    - or already under certificates/
    """
    found: list[dict[str, Any]] = []
    next_cursor = None

    log("Listing Cloudinary image resources…")
    while True:
        kwargs: dict[str, Any] = {
            "type": "upload",
            "resource_type": "image",
            "max_results": 500,
        }
        if next_cursor:
            kwargs["next_cursor"] = next_cursor

        result = cloudinary.api.resources(**kwargs)
        for res in result.get("resources", []):
            pid = res.get("public_id", "")
            if pid.startswith("certificate-") or pid.startswith("certificates/"):
                found.append(res)

        next_cursor = result.get("next_cursor")
        if not next_cursor:
            break

    log(f"Found {len(found)} certificate-like assets in Cloudinary")
    return found


def move_asset(resource: dict[str, Any]) -> dict[str, Any] | None:
    """
    Move asset into TARGET_FOLDER via rename (updates public_id / URL).
    Returns result with new public_id / url, or None if skipped.
    """
    old_id = resource["public_id"]
    resource_type = resource.get("resource_type", "image")
    fmt = resource.get("format", "png")

    # Already in target folder
    if old_id.startswith(TARGET_FOLDER + "/") or old_id == TARGET_FOLDER:
        log(f"Already in place: {old_id}")
        return {
            "old_public_id": old_id,
            "new_public_id": old_id,
            "new_url": build_delivery_url(
                old_id, resource_type, fmt, resource.get("version")
            ),
            "skipped": True,
        }

    new_id = new_public_id_for(old_id)
    if new_id == old_id:
        return None

    log(f"Move: {old_id}  →  {new_id}")
    if DRY_RUN:
        return {
            "old_public_id": old_id,
            "new_public_id": new_id,
            "new_url": build_delivery_url(new_id, resource_type, fmt),
            "skipped": False,
            "dry_run": True,
        }

    try:
        result = cloudinary.uploader.rename(
            old_id,
            new_id,
            resource_type=resource_type,
            overwrite=False,
        )
        # Also set asset_folder for dynamic-folder accounts (safe no-op-ish if unsupported)
        try:
            cloudinary.api.update(
                new_id,
                resource_type=resource_type,
                asset_folder=TARGET_FOLDER,
            )
        except Exception:
            pass

        return {
            "old_public_id": old_id,
            "new_public_id": result.get("public_id", new_id),
            "new_url": result.get(
                "secure_url",
                build_delivery_url(
                    result.get("public_id", new_id),
                    resource_type,
                    result.get("format", fmt),
                    result.get("version"),
                ),
            ),
            "skipped": False,
        }
    except Exception as exc:
        log(f"  FAILED rename {old_id}: {exc}")
        return None


# ---------------------------------------------------------------------------
# Supabase / Postgres data access
# ---------------------------------------------------------------------------

PERMISSION_FIX_SQL = """
-- Run this once in Supabase → SQL Editor, then retry the script:
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT ALL ON TABLES TO anon, authenticated, service_role;
""".strip()


def quote_ident(name: str) -> str:
    """Quote Postgres identifiers (needed for camelCase columns)."""
    return '"' + name.replace('"', '""') + '"'


def export_select_columns() -> list[str]:
    cols = set(SUPABASE_EXPORT_COLUMNS)
    cols.add(SUPABASE_ID_COLUMN)
    cols.add(SUPABASE_URL_COLUMN)
    return sorted(cols)


class DataStore:
    """Reads/writes OfficialCertificate via PostgREST or direct Postgres."""

    def __init__(self) -> None:
        self.mode = "postgres" if DATABASE_URL else "api"
        self.sb: Client | None = None
        self.pg = None
        if self.mode == "postgres":
            import psycopg2
            import psycopg2.extras

            self.pg = psycopg2.connect(DATABASE_URL)
            self.pg.autocommit = True
            self._extras = psycopg2.extras
            log("Using direct Postgres (DATABASE_URL)")
        else:
            self.sb = self._init_supabase_client()
            log("Using Supabase REST API")

    def _init_supabase_client(self) -> Client:
        key = SUPABASE_KEY
        if key.startswith("sb_publishable_"):
            print(
                "ERROR: SUPABASE_SERVICE_ROLE_KEY is a publishable key "
                "(sb_publishable_...).\n"
                "Use Secret key (sb_secret_...) or legacy service_role JWT (eyJ...).\n"
                "Or set DATABASE_URL instead."
            )
            sys.exit(1)
        return create_client(SUPABASE_URL, key)

    def close(self) -> None:
        if self.pg is not None:
            self.pg.close()

    def fetch_all_rows(self) -> list[dict[str, Any]]:
        if self.mode == "postgres":
            return self._fetch_postgres()
        return self._fetch_api()

    def _fetch_postgres(self) -> list[dict[str, Any]]:
        cols = export_select_columns()
        col_sql = ", ".join(quote_ident(c) for c in cols)
        table_sql = quote_ident(SUPABASE_TABLE)
        sql = f"SELECT {col_sql} FROM public.{table_sql}"
        with self.pg.cursor(cursor_factory=self._extras.RealDictCursor) as cur:
            cur.execute(sql)
            rows = [dict(r) for r in cur.fetchall()]
        log(f"Fetched {len(rows)} rows from Postgres public.{SUPABASE_TABLE}")
        return rows

    def _fetch_api(self) -> list[dict[str, Any]]:
        assert self.sb is not None
        page_size = 1000
        start = 0
        rows: list[dict[str, Any]] = []
        select = ",".join(export_select_columns())

        try:
            while True:
                resp = (
                    self.sb.table(SUPABASE_TABLE)
                    .select(select)
                    .range(start, start + page_size - 1)
                    .execute()
                )
                batch = resp.data or []
                rows.extend(batch)
                if len(batch) < page_size:
                    break
                start += page_size
        except Exception as exc:
            msg = str(exc)
            print("\nSupabase API error while reading rows:")
            print(f"  {msg}")
            if "permission denied for schema public" in msg or "42501" in msg:
                print(
                    "\nYour API key is reaching Supabase, but DB roles lost "
                    "access to schema public.\n"
                    "Fix option A — run this in Supabase SQL Editor:\n"
                )
                print(PERMISSION_FIX_SQL)
                print(
                    "\nFix option B — set DATABASE_URL in .env "
                    "(Project Settings → Database → Connection string URI)\n"
                )
            sys.exit(1)

        log(f"Fetched {len(rows)} rows from Supabase.{SUPABASE_TABLE}")
        return rows

    def update_url(self, row_id: Any, new_url: str) -> None:
        if DRY_RUN:
            log(f"Would update {SUPABASE_TABLE}.{SUPABASE_URL_COLUMN} id={row_id}")
            return
        if self.mode == "postgres":
            sql = (
                f"UPDATE public.{quote_ident(SUPABASE_TABLE)} "
                f"SET {quote_ident(SUPABASE_URL_COLUMN)} = %s "
                f"WHERE {quote_ident(SUPABASE_ID_COLUMN)} = %s"
            )
            with self.pg.cursor() as cur:
                cur.execute(sql, (new_url, row_id))
            return

        assert self.sb is not None
        self.sb.table(SUPABASE_TABLE).update({SUPABASE_URL_COLUMN: new_url}).eq(
            SUPABASE_ID_COLUMN, row_id
        ).execute()


def sync_supabase_urls(
    store: DataStore,
    rows: list[dict[str, Any]],
    moves_by_old_public_id: dict[str, dict[str, Any]],
) -> list[dict[str, Any]]:
    """
    For each row with a Cloudinary URL, apply move mapping and
    write back the new URL. Returns updated row dicts for export.
    """
    updated_rows: list[dict[str, Any]] = []
    url_updates = 0

    for row in rows:
        out = dict(row)
        url = row.get(SUPABASE_URL_COLUMN) or ""
        parsed = parse_cloudinary_url(url)
        if not parsed:
            updated_rows.append(out)
            continue

        old_pid = parsed["public_id"]
        move = moves_by_old_public_id.get(old_pid)

        if not move:
            fname = filename_from_public_id(old_pid)
            for k, v in moves_by_old_public_id.items():
                if filename_from_public_id(k) == fname:
                    move = v
                    break

        if move and not move.get("skipped") and move.get("new_url"):
            new_url = move["new_url"]
            if new_url != url:
                store.update_url(row[SUPABASE_ID_COLUMN], new_url)
                out[SUPABASE_URL_COLUMN] = new_url
                out["_migrated"] = True
                url_updates += 1
            else:
                out["_migrated"] = False
        else:
            if old_pid.startswith(TARGET_FOLDER + "/"):
                out["_migrated"] = False
            else:
                expected = new_public_id_for(old_pid)
                out["_note"] = (
                    f"No Cloudinary move matched; expected public_id={expected}"
                )
                out["_migrated"] = False

        updated_rows.append(out)

    log(f"Supabase URL updates: {url_updates}")
    return updated_rows


# ---------------------------------------------------------------------------
# Excel / Google Drive / Sheets
# ---------------------------------------------------------------------------

def export_columns(rows: list[dict[str, Any]]) -> list[str]:
    cols = list(SUPABASE_EXPORT_COLUMNS)
    for extra in ("_migrated", "_note"):
        if any(extra in r for r in rows) and extra not in cols:
            cols.append(extra)
    # Always include URL column if missing
    if SUPABASE_URL_COLUMN not in cols:
        cols.append(SUPABASE_URL_COLUMN)
    return cols


def write_local_xlsx(rows: list[dict[str, Any]], path: str) -> str:
    cols = export_columns(rows)
    wb = Workbook()
    ws = wb.active
    ws.title = GOOGLE_SHEET_TAB[:31] or "Certificates"
    ws.append(cols)
    for row in rows:
        ws.append([row.get(c, "") for c in cols])
    out = Path(path)
    if not DRY_RUN:
        wb.save(out)
        log(f"Wrote local Excel: {out.resolve()}")
    else:
        log(f"Would write local Excel: {out.resolve()} ({len(rows)} rows)")
    return str(out.resolve())


def get_google_creds():
    from google.oauth2.service_account import Credentials

    scopes = [
        "https://www.googleapis.com/auth/spreadsheets",
        "https://www.googleapis.com/auth/drive.file",
        "https://www.googleapis.com/auth/drive",
    ]
    sa_path = Path(GOOGLE_SA_JSON)
    if not sa_path.exists():
        raise FileNotFoundError(
            f"Google service account JSON not found: {sa_path}. "
            "Create a service account, download JSON, and share your Sheet/Drive folder with its email."
        )
    return Credentials.from_service_account_file(str(sa_path), scopes=scopes)


def write_google_sheet(rows: list[dict[str, Any]]) -> None:
    if not GOOGLE_SHEET_ID:
        log("GOOGLE_SHEET_ID not set — skipping Google Sheets export")
        return

    import gspread

    cols = export_columns(rows)
    values = [cols] + [[_cell(row.get(c)) for c in cols] for row in rows]

    log(f"Writing {len(rows)} rows to Google Sheet {GOOGLE_SHEET_ID} / {GOOGLE_SHEET_TAB}")
    if DRY_RUN:
        return

    creds = get_google_creds()
    gc = gspread.authorize(creds)
    sh = gc.open_by_key(GOOGLE_SHEET_ID)

    try:
        ws = sh.worksheet(GOOGLE_SHEET_TAB)
    except gspread.WorksheetNotFound:
        ws = sh.add_worksheet(
            title=GOOGLE_SHEET_TAB, rows=max(len(values) + 10, 100), cols=len(cols) + 5
        )

    ws.clear()
    ws.update(values, value_input_option="RAW")
    log("Google Sheet updated")


def _cell(value: Any) -> Any:
    if value is None:
        return ""
    if isinstance(value, bool):
        return str(value)
    return value


def upload_xlsx_to_drive(local_path: str) -> str | None:
    if not GOOGLE_DRIVE_FOLDER_ID:
        log("GOOGLE_DRIVE_FOLDER_ID not set — skipping Drive upload")
        return None
    if DRY_RUN:
        log(f"Would upload {local_path} to Drive folder {GOOGLE_DRIVE_FOLDER_ID}")
        return None

    from googleapiclient.discovery import build
    from googleapiclient.http import MediaFileUpload

    creds = get_google_creds()
    drive = build("drive", "v3", credentials=creds)
    name = Path(local_path).name
    stamp = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    file_metadata = {
        "name": f"certificates_export_{stamp}.xlsx",
        "parents": [GOOGLE_DRIVE_FOLDER_ID],
    }
    media = MediaFileUpload(
        local_path,
        mimetype="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        resumable=True,
    )
    created = (
        drive.files()
        .create(body=file_metadata, media_body=media, fields="id,webViewLink")
        .execute()
    )
    link = created.get("webViewLink")
    log(f"Uploaded to Drive: {link} (id={created.get('id')})")
    return link


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main() -> None:
    require_env()
    init_cloudinary()
    store = DataStore()

    print("=" * 60)
    print("Certificate migration")
    print(f"  Cloudinary cloud : {CLOUD_NAME}")
    print(f"  Target folder    : {TARGET_FOLDER}")
    print(f"  Supabase table   : {SUPABASE_TABLE}")
    print(f"  Data mode        : {store.mode}")
    print(f"  Dry run          : {DRY_RUN}")
    print("=" * 60)

    try:
        # 1) Folders
        ensure_folders()

        # 2) Move Cloudinary assets
        resources = list_certificate_resources()
        moves_by_old: dict[str, dict[str, Any]] = {}
        moved = 0
        skipped = 0
        failed = 0

        for res in resources:
            result = move_asset(res)
            if result is None:
                failed += 1
                continue
            moves_by_old[result["old_public_id"]] = result
            if result.get("skipped"):
                skipped += 1
            else:
                moved += 1

        log(f"Cloudinary moves: {moved} moved, {skipped} already ok, {failed} failed")

        # 3) Supabase → update URLs from moves
        rows = store.fetch_all_rows()

        # Also move any assets referenced in DB that weren't found by listing prefix
        for row in rows:
            url = row.get(SUPABASE_URL_COLUMN) or ""
            parsed = parse_cloudinary_url(url)
            if not parsed:
                continue
            pid = parsed["public_id"]
            if pid in moves_by_old:
                continue
            if pid.startswith(TARGET_FOLDER + "/"):
                continue
            fake_res = {
                "public_id": pid,
                "resource_type": parsed.get("resource_type", "image"),
                "format": parsed.get("format") or "png",
                "version": parsed.get("version"),
            }
            result = move_asset(fake_res)
            if result:
                moves_by_old[result["old_public_id"]] = result

        updated_rows = sync_supabase_urls(store, rows, moves_by_old)

        # 4) Export to Excel / Sheets / Drive
        local_path = None
        if WRITE_LOCAL_XLSX:
            local_path = write_local_xlsx(updated_rows, LOCAL_XLSX_PATH)

        try:
            write_google_sheet(updated_rows)
        except Exception as exc:
            log(f"Google Sheets export failed: {exc}")

        if local_path and GOOGLE_DRIVE_FOLDER_ID and not DRY_RUN:
            try:
                upload_xlsx_to_drive(local_path)
            except Exception as exc:
                log(f"Drive upload failed: {exc}")
        elif local_path and GOOGLE_DRIVE_FOLDER_ID and DRY_RUN:
            upload_xlsx_to_drive(local_path)

        print("=" * 60)
        if DRY_RUN:
            print("Dry run complete. Set DRY_RUN=false in .env to apply changes.")
        else:
            print("Migration complete.")
        print("=" * 60)
    finally:
        store.close()


if __name__ == "__main__":
    main()
