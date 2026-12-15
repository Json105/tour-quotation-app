"""Unit tests for data cleaning, filename parsing, and Strapi payload builders."""

from __future__ import annotations

import math
import sys
from pathlib import Path

import pandas as pd
import pytest

TOOLS_DIR = Path(__file__).resolve().parents[1]
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))

from etl.transformers import (
    SHEET_SPECS,
    build_attraction_payload,
    build_hotel_payload,
    build_meal_payload,
    build_transport_payload,
    extract_attraction_name_from_filename,
    safe_number,
    safe_str,
)


class TestSafeCleaners:
    def test_safe_str_handles_missing_and_whitespace(self) -> None:
        assert safe_str(None) == ""
        assert safe_str(float("nan")) == ""
        assert safe_str(pd.NA) == ""
        assert safe_str("  札幌時計台  ") == "札幌時計台"
        assert safe_str(123) == "123"

    @pytest.mark.parametrize(
        ("raw", "expected"),
        [
            (None, 0),
            (float("nan"), 0),
            (float("inf"), 0),
            (True, 0),
            (1500, 1500),
            (1500.0, 1500),
            (12.5, 12.5),
            ("1,500", 1500),
            (" 2,400.5 ", 2400.5),
            ("", 0),
            ("invalid", 0),
        ],
    )
    def test_safe_number_edge_cases(self, raw: object, expected: int | float) -> None:
        result = safe_number(raw)
        assert not (isinstance(result, float) and math.isnan(result))
        assert result == expected


class TestFilenameParsing:
    @pytest.mark.parametrize(
        ("filename", "expected"),
        [
            ("示範時計台(春).jpg", "示範時計台"),
            ("示範時計台（冬）.PNG", "示範時計台"),
            ("櫻花展望台.png", "櫻花展望台"),
            ("北海道公園(夏)(備註).jpeg", "北海道公園"),
            ("  溫泉街  .webp", "溫泉街"),
        ],
    )
    def test_extract_attraction_name(self, filename: str, expected: str) -> None:
        assert extract_attraction_name_from_filename(filename) == expected


class TestSheetSpecsAndBuilders:
    def test_attraction_payload_cleans_nan_and_commas(self) -> None:
        payload = build_attraction_payload(
            {
                "名稱": " 示範景點 ",
                "成本": "1,200",
                "官網連結": float("nan"),
                "描述": None,
                "地區編碼": "JP11",
            }
        )
        assert payload == {
            "name": "示範景點",
            "cost": 1200,
            "websiteUrl": "",
            "description": "",
            "regionCode": "JP11",
        }

    def test_meal_and_hotel_payloads(self) -> None:
        meal = build_meal_payload(
            {"名稱": "拉麵店", "成本": 1800, "官網連結": "", "備註": "午餐", "地區編碼": "JP11"}
        )
        hotel = build_hotel_payload(
            {"名稱": "溫泉旅館", "官網連結": "https://example.com", "備註": "含早", "地區編碼": "JP14"}
        )
        assert meal["description"] == "午餐"
        assert hotel["websiteUrl"] == "https://example.com"

    def test_transport_spec_uses_internal_part_name_key(self) -> None:
        spec = SHEET_SPECS["交通"]
        assert spec.key_column == "內部零件名稱"
        payload = build_transport_payload(
            {
                "內部零件名稱": "HIACE-10",
                "外部顯示名稱": "10人座包車",
                "每日車價": "65,000",
                "超時費": float("nan"),
                "超公里費": 300,
                "司機午餐費": 1500,
                "司機晚餐費": 2000,
                "司機住宿費": 8000,
            }
        )
        assert payload["name"] == "HIACE-10"
        assert payload["dailyRate"] == 65000
        assert payload["overtimeFee"] == 0
