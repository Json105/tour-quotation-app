"""Resilient HTTP client for Strapi CMS REST and Media Library APIs."""

from __future__ import annotations

import logging
import mimetypes
from pathlib import Path
from typing import Any, Literal, Mapping

import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

from etl.config import StrapiSettings

logger = logging.getLogger(__name__)


class StrapiClient:
    """Session-backed Strapi API client with exponential backoff retry and pagination."""

    def __init__(
        self,
        settings: StrapiSettings,
        session: requests.Session | None = None,
    ) -> None:
        self.settings = settings
        self.session = session or self._build_session(settings)

    def __enter__(self) -> StrapiClient:
        return self

    def __exit__(self, *args: object) -> None:
        self.close()

    def close(self) -> None:
        self.session.close()

    @staticmethod
    def _build_session(settings: StrapiSettings) -> requests.Session:
        session = requests.Session()
        retry = Retry(
            total=settings.max_retries,
            backoff_factor=settings.backoff_factor,
            status_forcelist=(429, 500, 502, 503, 504),
            allowed_methods=("GET", "POST", "PUT"),
            raise_on_status=False,
        )
        adapter = HTTPAdapter(max_retries=retry)
        session.mount("http://", adapter)
        session.mount("https://", adapter)
        session.headers.update({"Authorization": f"Bearer {settings.api_token}"})
        return session

    def _url(self, path: str) -> str:
        return f"{self.settings.base_url}/api/{path.lstrip('/')}"

    def find_by_field(
        self,
        endpoint: str,
        field: str,
        value: str,
    ) -> dict[str, Any] | None:
        """Query a collection item by exact field value using URL-encoded params."""
        resp = self.session.get(
            self._url(endpoint),
            params={f"filters[{field}][$eq]": value},
            timeout=self.settings.timeout,
        )
        resp.raise_for_status()
        items = resp.json().get("data", [])
        return items[0] if items else None

    def upsert_item(
        self,
        endpoint: str,
        key_field: str,
        payload: Mapping[str, Any],
        *,
        dry_run: bool = False,
    ) -> Literal["created", "updated"]:
        """Idempotently create or update a Strapi entry matched on key_field."""
        key_value = str(payload.get(key_field, "")).strip()
        if not key_value:
            raise ValueError(f"Payload 缺少必填鍵值欄位: {key_field}")

        if dry_run:
            logger.info("[DRY-RUN] upsert %s (%s=%s)", endpoint, key_field, key_value)
            return "created"

        existing = self.find_by_field(endpoint, key_field, key_value)
        if existing:
            item_id = existing.get("documentId") or existing.get("id")
            update_payload = {k: v for k, v in payload.items() if k != key_field}
            resp = self.session.put(
                self._url(f"{endpoint}/{item_id}"),
                json={"data": update_payload},
                timeout=self.settings.timeout,
            )
            resp.raise_for_status()
            return "updated"

        resp = self.session.post(
            self._url(endpoint),
            json={"data": dict(payload)},
            timeout=self.settings.timeout,
        )
        resp.raise_for_status()
        return "created"

    def update_item(
        self,
        endpoint: str,
        document_id: str | int,
        data: Mapping[str, Any],
        *,
        dry_run: bool = False,
    ) -> None:
        """Update specific fields of an existing Strapi entry."""
        if dry_run:
            logger.info("[DRY-RUN] update %s/%s: %s", endpoint, document_id, dict(data))
            return

        resp = self.session.put(
            self._url(f"{endpoint}/{document_id}"),
            json={"data": dict(data)},
            timeout=self.settings.timeout,
        )
        resp.raise_for_status()

    def list_all_media_files(self, page_size: int = 100) -> list[dict[str, Any]]:
        """Fetch all files from Strapi Media Library across paginated responses."""
        all_files: list[dict[str, Any]] = []
        start = 0

        while True:
            resp = self.session.get(
                self._url("upload/files"),
                params={"start": start, "limit": page_size},
                timeout=self.settings.timeout,
            )
            resp.raise_for_status()
            body = resp.json()

            if isinstance(body, list):
                batch = body
            elif isinstance(body, dict):
                batch = body.get("results") or body.get("data") or []
            else:
                batch = []

            all_files.extend(batch)
            if len(batch) < page_size:
                break
            start += page_size

        return all_files

    def is_image_uploaded(self, filename: str) -> bool:
        """Check whether a file with exact name exists in Media Library."""
        resp = self.session.get(
            self._url("upload/files"),
            params={"filters[name][$eq]": filename},
            timeout=self.settings.timeout,
        )
        resp.raise_for_status()
        files = resp.json()
        return bool(isinstance(files, list) and len(files) > 0)

    def upload_image(
        self,
        image_path: Path,
        *,
        existing_names: set[str] | None = None,
        dry_run: bool = False,
    ) -> Literal["created", "skipped"]:
        """Upload an image file if not already present in Media Library."""
        filename = image_path.name
        already_exists = (
            filename in existing_names
            if existing_names is not None
            else (False if dry_run else self.is_image_uploaded(filename))
        )
        if already_exists:
            return "skipped"

        if dry_run:
            logger.info("[DRY-RUN] upload image: %s", image_path)
            return "created"

        mime_type, _ = mimetypes.guess_type(str(image_path))
        with image_path.open("rb") as fp:
            resp = self.session.post(
                self._url("upload"),
                files={"files": (filename, fp, mime_type or "application/octet-stream")},
                timeout=self.settings.timeout,
            )
        resp.raise_for_status()
        if existing_names is not None:
            existing_names.add(filename)
        return "created"
