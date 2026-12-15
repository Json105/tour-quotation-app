"""Stage 3 CLI: Link uploaded Media Library images to matching Strapi entries."""

from __future__ import annotations

import argparse
import logging
import sys
from collections import defaultdict
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent))

from etl.config import SUPPORTED_IMAGE_EXTENSIONS, StrapiSettings, setup_logging
from etl.reporting import ExecutionReport
from etl.strapi_client import StrapiClient
from etl.transformers import extract_attraction_name_from_filename

logger = logging.getLogger(__name__)


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Stage 3: 從 Media Library 檔名推斷景點名稱，批次關聯圖片至 Strapi 項目。"
    )
    parser.add_argument("--endpoint", default="attractions", help="Strapi Collection API 名稱")
    parser.add_argument("--image-field", default="images", help="目標圖片欄位名稱")
    parser.add_argument(
        "--images-dir",
        type=Path,
        default=None,
        help="搭配 --dry-run 使用：離線掃描本地圖片模擬檔名解析與分組",
    )
    parser.add_argument("--env-file", type=Path, default=None, help="指定 .env 設定檔路徑")
    parser.add_argument("--dry-run", action="store_true", help="模擬關聯更新但不寫入 Strapi")
    parser.add_argument("-v", "--verbose", action="store_true", help="顯示詳細除錯日誌")
    return parser


def group_media_by_attraction(media_files: list[dict[str, Any]]) -> dict[str, list[int]]:
    """Group media IDs by attraction name extracted from each filename."""
    grouped: dict[str, list[int]] = defaultdict(list)
    for media in media_files:
        filename = str(media.get("name", ""))
        attraction_name = extract_attraction_name_from_filename(filename)
        if not attraction_name:
            continue
        grouped[attraction_name].append(media["id"])
    return dict(grouped)


def link_images_to_entries(
    client: StrapiClient,
    *,
    endpoint: str = "attractions",
    image_field: str = "images",
    images_dir: Path | None = None,
    dry_run: bool = False,
) -> ExecutionReport:
    """Resolve media files to target entries and update image relation fields."""
    report = ExecutionReport(stage="Stage 3 - 景點圖片關聯")

    if dry_run and images_dir is not None:
        if not images_dir.is_dir():
            raise FileNotFoundError(f"找不到圖片目錄: {images_dir}")
        local_files = sorted(
            p
            for p in images_dir.rglob("*")
            if p.is_file() and p.suffix.lower() in SUPPORTED_IMAGE_EXTENSIONS
        )
        media_files = [{"id": idx + 1, "name": p.name} for idx, p in enumerate(local_files)]
    elif dry_run:
        logger.info("[DRY-RUN] 未指定 --images-dir，跳過線上 Media Library 查詢")
        return report
    else:
        media_files = client.list_all_media_files()

    grouped = group_media_by_attraction(media_files)
    logger.info("共解析出 %d 組景點圖片對應", len(grouped))

    for attraction_name, media_ids in grouped.items():
        if dry_run:
            logger.info("[DRY-RUN] 將關聯 %s -> %s=%s", attraction_name, image_field, media_ids)
            report.record_updated()
            continue

        try:
            entry = client.find_by_field(endpoint, "name", attraction_name)
            if not entry:
                logger.warning("找不到目標資料: %s", attraction_name)
                report.record_skipped()
                continue

            doc_id = entry.get("documentId") or entry.get("id")
            client.update_item(endpoint, doc_id, {image_field: media_ids}, dry_run=False)
            logger.info("成功關聯 %s (%d 張圖片)", attraction_name, len(media_ids))
            report.record_updated()
        except Exception as exc:
            msg = f"{attraction_name} 關聯失敗: {exc}"
            logger.error(msg)
            report.record_failed(msg)

    return report


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    setup_logging(verbose=args.verbose)

    try:
        settings = StrapiSettings.from_env(args.env_file, dry_run=args.dry_run)
        with StrapiClient(settings) as client:
            report = link_images_to_entries(
                client,
                endpoint=args.endpoint,
                image_field=args.image_field,
                images_dir=args.images_dir,
                dry_run=args.dry_run,
            )
    except Exception as exc:
        logger.error("執行失敗: %s", exc, exc_info=args.verbose)
        return 1

    print(report.format_summary())
    return report.exit_code


if __name__ == "__main__":
    raise SystemExit(main())
