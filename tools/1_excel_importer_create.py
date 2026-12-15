"""Stage 1 CLI: Idempotently sync Excel resource worksheets into Strapi CMS."""

from __future__ import annotations

import argparse
import logging
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from etl.config import StrapiSettings, setup_logging
from etl.reporting import ExecutionReport
from etl.strapi_client import StrapiClient
from etl.transformers import SHEET_SPECS, load_cleaned_sheets, safe_str

logger = logging.getLogger(__name__)


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Stage 1: 讀取項目資料庫 Excel，冪等同步（新增或更新）至 Strapi CMS。"
    )
    parser.add_argument("--file", type=Path, required=True, help="項目資料庫 Excel 路徑")
    sheet_group = parser.add_mutually_exclusive_group(required=True)
    sheet_group.add_argument(
        "--sheet",
        choices=list(SHEET_SPECS.keys()),
        help="指定要同步的工作表名稱",
    )
    sheet_group.add_argument(
        "--all-sheets",
        action="store_true",
        help="同步 Excel 中所有已支援的工作表",
    )
    parser.add_argument("--env-file", type=Path, default=None, help="指定 .env 設定檔路徑")
    parser.add_argument("--dry-run", action="store_true", help="模擬執行但不發送寫入請求")
    parser.add_argument("-v", "--verbose", action="store_true", help="顯示詳細除錯日誌")
    return parser


def sync_excel_to_strapi(
    excel_path: Path,
    sheet_names: list[str],
    client: StrapiClient,
    *,
    dry_run: bool = False,
) -> ExecutionReport:
    """Sync selected worksheets from Excel to their respective Strapi endpoints."""
    report = ExecutionReport(stage="Stage 1 - Excel 同步至 Strapi")
    sheets = load_cleaned_sheets(excel_path)

    for sheet_name in sheet_names:
        if sheet_name not in sheets:
            msg = f"找不到工作表「{sheet_name}」，可用工作表: {list(sheets.keys())}"
            logger.error(msg)
            report.record_failed(msg)
            continue

        spec = SHEET_SPECS[sheet_name]
        df = sheets[sheet_name]
        logger.info("開始處理工作表「%s」-> /api/%s (%d 筆)", sheet_name, spec.endpoint, len(df))

        for idx, row in df.iterrows():
            key_val = safe_str(row.get(spec.key_column))
            if not key_val:
                report.record_skipped()
                continue

            payload = spec.builder(row)
            try:
                outcome = client.upsert_item(
                    spec.endpoint,
                    spec.key_field_strapi,
                    payload,
                    dry_run=dry_run,
                )
                if outcome == "created":
                    report.record_created()
                else:
                    report.record_updated()
                logger.debug("[%s] %s -> %s", sheet_name, key_val, outcome)
            except Exception as exc:
                msg = f"[{sheet_name}] row={idx} ({key_val}) 同步失敗: {exc}"
                logger.error(msg)
                report.record_failed(msg)

    return report


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    setup_logging(verbose=args.verbose)

    try:
        settings = StrapiSettings.from_env(args.env_file, dry_run=args.dry_run)
        target_sheets = list(SHEET_SPECS.keys()) if args.all_sheets else [args.sheet]
        with StrapiClient(settings) as client:
            report = sync_excel_to_strapi(
                excel_path=args.file,
                sheet_names=target_sheets,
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
