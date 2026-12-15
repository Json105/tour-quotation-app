"""Stage 2 CLI: Recursively upload deduplicated images to Strapi Media Library."""

from __future__ import annotations

import argparse
import logging
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from etl.config import SUPPORTED_IMAGE_EXTENSIONS, StrapiSettings, setup_logging
from etl.reporting import ExecutionReport
from etl.strapi_client import StrapiClient

logger = logging.getLogger(__name__)


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Stage 2: 遞迴掃描圖片目錄，預先比對媒體庫去重後批次上傳至 Strapi。"
    )
    parser.add_argument("--images-dir", type=Path, required=True, help="圖片來源資料夾路徑")
    parser.add_argument("--env-file", type=Path, default=None, help="指定 .env 設定檔路徑")
    parser.add_argument("--dry-run", action="store_true", help="僅掃描與預覽上傳清單，不發送請求")
    parser.add_argument("-v", "--verbose", action="store_true", help="顯示詳細除錯日誌")
    return parser


def collect_image_files(images_dir: Path) -> list[Path]:
    """Recursively gather sorted image paths matching supported extensions."""
    if not images_dir.is_dir():
        raise FileNotFoundError(f"找不到圖片目錄: {images_dir}")
    return sorted(
        path
        for path in images_dir.rglob("*")
        if path.is_file() and path.suffix.lower() in SUPPORTED_IMAGE_EXTENSIONS
    )


def upload_images_batch(
    images_dir: Path,
    client: StrapiClient,
    *,
    dry_run: bool = False,
) -> ExecutionReport:
    """Upload images with pre-fetched Media Library filename cache (O(1) lookup)."""
    report = ExecutionReport(stage="Stage 2 - 圖片批次上傳至 Strapi")
    image_paths = collect_image_files(images_dir)

    existing_names: set[str] = set()
    if not dry_run:
        media_files = client.list_all_media_files()
        existing_names = {str(item.get("name", "")) for item in media_files if item.get("name")}
        logger.info("已載入 Media Library 現有檔案快取: %d 筆", len(existing_names))

    for image_path in image_paths:
        try:
            outcome = client.upload_image(
                image_path,
                existing_names=existing_names,
                dry_run=dry_run,
            )
            if outcome == "created":
                report.record_created()
            else:
                report.record_skipped()
        except Exception as exc:
            msg = f"{image_path.name} 上傳失敗: {exc}"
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
            report = upload_images_batch(
                images_dir=args.images_dir,
                client=client,
                dry_run=args.dry_run,
            )
    except Exception as exc:
        logger.error("執行失敗: %s", exc, exc_info=args.verbose)
        return 1

    print(report.format_summary())
    return report.exit_code


if __name__ == "__main__":
    raise SystemExit(main())
