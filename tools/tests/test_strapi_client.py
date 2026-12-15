"""Unit tests for StrapiClient retry configuration, URL encoding, pagination, and upsert."""

from __future__ import annotations

import sys
from pathlib import Path
from unittest.mock import MagicMock

import requests

TOOLS_DIR = Path(__file__).resolve().parents[1]
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))

from etl.config import StrapiSettings
from etl.strapi_client import StrapiClient


def _make_response(json_data: object, status_code: int = 200) -> MagicMock:
    resp = MagicMock(spec=requests.Response)
    resp.status_code = status_code
    resp.json.return_value = json_data
    resp.raise_for_status.return_value = None
    return resp


class TestStrapiClient:
    def setup_method(self) -> None:
        self.settings = StrapiSettings(base_url="http://localhost:1337/", api_token="test-token")

    def test_find_by_field_uses_encoded_params(self) -> None:
        mock_session = MagicMock(spec=requests.Session)
        mock_session.get.return_value = _make_response({"data": [{"id": 1, "documentId": "doc-1"}]})

        client = StrapiClient(self.settings, session=mock_session)
        found = client.find_by_field("attractions", "name", "Cafe & Bar #1")

        assert found == {"id": 1, "documentId": "doc-1"}
        mock_session.get.assert_called_once()
        call_kwargs = mock_session.get.call_args.kwargs
        assert call_kwargs["params"] == {"filters[name][$eq]": "Cafe & Bar #1"}

    def test_upsert_creates_when_missing(self) -> None:
        mock_session = MagicMock(spec=requests.Session)
        mock_session.get.return_value = _make_response({"data": []})
        mock_session.post.return_value = _make_response({"data": {"id": 10}}, 201)

        client = StrapiClient(self.settings, session=mock_session)
        outcome = client.upsert_item("attractions", "name", {"name": "新景點", "cost": 500})

        assert outcome == "created"
        mock_session.post.assert_called_once()
        assert mock_session.post.call_args.kwargs["json"] == {
            "data": {"name": "新景點", "cost": 500}
        }
        mock_session.put.assert_not_called()

    def test_upsert_updates_without_key_field_when_exists(self) -> None:
        mock_session = MagicMock(spec=requests.Session)
        mock_session.get.return_value = _make_response(
            {"data": [{"id": 2, "documentId": "doc-abc"}]}
        )
        mock_session.put.return_value = _make_response({"data": {"id": 2}})

        client = StrapiClient(self.settings, session=mock_session)
        outcome = client.upsert_item(
            "attractions",
            "name",
            {"name": "既有景點", "cost": 900, "regionCode": "JP11"},
        )

        assert outcome == "updated"
        mock_session.put.assert_called_once()
        put_url = mock_session.put.call_args.args[0]
        assert put_url.endswith("/api/attractions/doc-abc")
        assert mock_session.put.call_args.kwargs["json"] == {
            "data": {"cost": 900, "regionCode": "JP11"}
        }

    def test_upsert_dry_run_makes_no_http_requests(self) -> None:
        mock_session = MagicMock(spec=requests.Session)
        client = StrapiClient(self.settings, session=mock_session)

        outcome = client.upsert_item(
            "attractions",
            "name",
            {"name": "測試景點", "cost": 100},
            dry_run=True,
        )

        assert outcome == "created"
        mock_session.get.assert_not_called()
        mock_session.post.assert_not_called()
        mock_session.put.assert_not_called()

    def test_list_all_media_files_paginates_until_exhausted(self) -> None:
        mock_session = MagicMock(spec=requests.Session)
        mock_session.get.side_effect = [
            _make_response([{"id": 1, "name": "a.jpg"}, {"id": 2, "name": "b.jpg"}]),
            _make_response([{"id": 3, "name": "c.jpg"}]),
        ]

        client = StrapiClient(self.settings, session=mock_session)
        files = client.list_all_media_files(page_size=2)

        assert [f["id"] for f in files] == [1, 2, 3]
        assert mock_session.get.call_count == 2
        assert mock_session.get.call_args_list[0].kwargs["params"] == {"start": 0, "limit": 2}
        assert mock_session.get.call_args_list[1].kwargs["params"] == {"start": 2, "limit": 2}

    def test_upload_image_skips_cached_and_uploads_new(self, tmp_path: Path) -> None:
        img = tmp_path / "demo.jpg"
        img.write_bytes(b"fake-jpg")

        mock_session = MagicMock(spec=requests.Session)
        mock_session.post.return_value = _make_response([{"id": 99}], 201)
        client = StrapiClient(self.settings, session=mock_session)

        cache = {"existing.jpg"}
        assert client.upload_image(tmp_path / "existing.jpg", existing_names=cache) == "skipped"
        mock_session.post.assert_not_called()

        assert client.upload_image(img, existing_names=cache) == "created"
        mock_session.post.assert_called_once()
        assert "demo.jpg" in cache
