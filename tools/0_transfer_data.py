"""Stage 0 CLI: Convert regional pricing Excel sheets into standard item database."""

from __future__ import annotations

import argparse
import logging
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from etl.config import setup_logging
from etl.transformers import transfer_excel_attractions

logger = logging.getLogger(__name__)


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Stage 0: 將地區景點料金 Excel 轉換為標準項目資料庫格式，並自動對應地區編碼。"
    )
    parser.add_argument("--source", type=Path, required=True, help="來源景點料金 Excel 路徑")
    parser.add_argument("--target", type=Path, required=True, help="目標項目資料庫範本 Excel 路徑")
    parser.add_argument("--output", type=Path, required=True, help="輸出 Excel 檔案路徑")
    parser.add_argument("--dry-run", action="store_true", help="僅模擬轉換並顯示摘要，不寫入檔案")
    parser.add_argument("-v", "--verbose", action="store_true", help="顯示詳細除錯日誌")
    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    setup_logging(verbose=args.verbose)

    try:
        report = transfer_excel_attractions(
            source_path=args.source,
            target_path=args.target,
            output_path=args.output,
            dry_run=args.dry_run,
        )
    except Exception as exc:
        logger.error("轉換失敗: %s", exc, exc_info=args.verbose)
        return 1

    print(report.format_summary())
    return report.exit_code


if __name__ == "__main__":
    raise SystemExit(main())
