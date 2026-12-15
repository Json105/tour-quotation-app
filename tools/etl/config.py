"""Configuration, logging setup, and region mappings for the ETL pipeline."""

from __future__ import annotations

import logging
import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

SUPPORTED_IMAGE_EXTENSIONS: frozenset[str] = frozenset(
    {".jpg", ".jpeg", ".png", ".gif", ".webp", ".bmp", ".tiff"}
)

AREA_CODE_MAP: dict[str, str] = {
    "札幌定山溪": "JP11",
    "小樽二世谷積丹": "JP12",
    "函館大沼松前": "JP13",
    "洞爺登別室蘭": "JP14",
    "富良野美瑛": "JP15",
    "旭川層雲峽": "JP16",
    "帶廣十勝星野": "JP17",
    "釧路阿寒根室": "JP18",
    "網走知床北見": "JP19",
    "仙台": "JP21",
    "山形": "JP22",
    "秋田": "JP23",
    "青森": "JP24",
    "岩手": "JP25",
    "福島": "JP26",
    "東京川越": "JP31",
    "橫浜鎌倉": "JP32",
    "箱根伊豆": "JP33",
    "山梨富士": "JP34",
    "軽井沢": "JP35",
    "栃木群馬": "JP36",
    "茨城千葉": "JP37",
    "新潟": "JP38",
    "名古屋": "JP41",
    "岐阜高山": "JP42",
    "富山立山黑部": "JP43",
    "金澤石川": "JP44",
    "松本長野": "JP45",
    "福井新潟": "JP46",
    "大阪": "JP51",
    "奈良宇治": "JP52",
    "京都": "JP53",
    "滋賀琵琶": "JP54",
    "神戶": "JP55",
    "丹後": "JP56",
    "和歌山": "JP57",
    "三重": "JP58",
    "四國": "JP60",
    "香川高松": "JP61",
    "德島淡路": "JP62",
    "高知中央": "JP63",
    "松山道後": "JP64",
    "愛媛四万十": "JP65",
    "山陸山陽": "JP70",
    "岡山倉敷": "JP71",
    "廣島瀨戶": "JP72",
    "鳥取米子": "JP73",
    "島根松江": "JP74",
    "山口岩國": "JP75",
    "兵庫丹後": "JP76",
    "九州": "JP80",
    "福岡柳川": "JP81",
    "熊本阿蘇": "JP82",
    "佐賀長崎": "JP83",
    "大分宮崎": "JP84",
    "霧島指宿": "JP85",
    "北九州下關": "JP86",
    "那霸宜野灣": "JP91",
    "豐見糸滿南城": "JP92",
    "北谷讀谷恩納": "JP93",
    "名護今歸仁": "JP94",
    "國頭離島": "JP95",
}


@dataclass(frozen=True)
class StrapiSettings:
    """Validated connection settings for Strapi CMS API requests."""

    base_url: str
    api_token: str
    timeout: float = 15.0
    max_retries: int = 3
    backoff_factor: float = 0.5

    @classmethod
    def from_env(
        cls,
        env_file: Path | None = None,
        *,
        dry_run: bool = False,
    ) -> StrapiSettings:
        """Load and validate Strapi settings from environment variables."""
        if env_file is not None:
            load_dotenv(dotenv_path=env_file, override=True)
        else:
            load_dotenv()

        raw_url = os.getenv("STRAPI_URL", "").strip()
        raw_token = os.getenv("API_TOKEN", "").strip()

        if dry_run:
            raw_url = raw_url or "http://localhost:1337"
            raw_token = raw_token or "dry-run-token"

        missing: list[str] = []
        if not raw_url:
            missing.append("STRAPI_URL")
        if not raw_token:
            missing.append("API_TOKEN")
        if missing:
            raise ValueError(
                f"缺少必要環境變數: {', '.join(missing)}。請設定 .env 或提供 --env-file。"
            )

        return cls(base_url=raw_url.rstrip("/"), api_token=raw_token)


def setup_logging(verbose: bool = False) -> None:
    """Configure root logger with structured timestamped output."""
    level = logging.DEBUG if verbose else logging.INFO
    logging.basicConfig(
        level=level,
        format="%(asctime)s | %(levelname)-7s | %(name)s | %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
        force=True,
    )
