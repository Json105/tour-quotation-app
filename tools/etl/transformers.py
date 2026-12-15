"""Pure data cleaning, payload builders, and Excel transformation utilities."""

from __future__ import annotations

import logging
import math
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Callable, Mapping

import pandas as pd
from openpyxl import load_workbook

from etl.config import AREA_CODE_MAP
from etl.reporting import ExecutionReport

logger = logging.getLogger(__name__)

_PAREN_PATTERN = re.compile(r"[\(（][^\)）]*[\)）]")


def safe_str(value: Any) -> str:
    """Convert cell value to a stripped string, returning '' for None or NaN."""
    if value is None:
        return ""
    if isinstance(value, float) and math.isnan(value):
        return ""
    if pd.isna(value):
        return ""
    return str(value).strip()


def safe_number(value: Any, default: int | float = 0) -> int | float:
    """Parse numeric cell values safely, stripping commas/spaces and avoiding NaN."""
    if value is None or isinstance(value, bool):
        return default
    if isinstance(value, (int, float)):
        if isinstance(value, float) and (math.isnan(value) or math.isinf(value)):
            return default
        return int(value) if float(value).is_integer() else float(value)

    if pd.isna(value):
        return default

    cleaned = str(value).strip().replace(",", "").replace(" ", "")
    if not cleaned:
        return default
    try:
        parsed = float(cleaned)
    except ValueError:
        return default
    if math.isnan(parsed) or math.isinf(parsed):
        return default
    return int(parsed) if parsed.is_integer() else parsed


def clean_column_name(column: Any) -> str:
    """Normalize Excel multi-line header like '名稱\\n[文字]' to '名稱'."""
    return str(column).split("\n")[0].strip()


def load_cleaned_sheets(excel_path: Path) -> dict[str, pd.DataFrame]:
    """Read all worksheets from an Excel workbook with normalized header names."""
    raw_sheets = pd.read_excel(excel_path, sheet_name=None)
    return {
        name: df.rename(columns=clean_column_name)
        for name, df in raw_sheets.items()
    }


def extract_attraction_name_from_filename(filename: str) -> str:
    """Infer attraction name from image filename by removing parentheses and extension."""
    stem = Path(filename).stem
    cleaned = _PAREN_PATTERN.sub("", stem)
    return cleaned.strip()


def build_attraction_payload(row: Mapping[str, Any]) -> dict[str, Any]:
    return {
        "name": safe_str(row.get("名稱")),
        "cost": safe_number(row.get("成本"), 0),
        "websiteUrl": safe_str(row.get("官網連結")),
        "description": safe_str(row.get("描述")),
        "regionCode": safe_str(row.get("地區編碼")),
    }


def build_meal_payload(row: Mapping[str, Any]) -> dict[str, Any]:
    return {
        "name": safe_str(row.get("名稱")),
        "cost": safe_number(row.get("成本"), 0),
        "websiteUrl": safe_str(row.get("官網連結")),
        "description": safe_str(row.get("備註")),
        "regionCode": safe_str(row.get("地區編碼")),
    }


def build_transport_payload(row: Mapping[str, Any]) -> dict[str, Any]:
    return {
        "name": safe_str(row.get("內部零件名稱")),
        "displayName": safe_str(row.get("外部顯示名稱")),
        "dailyRate": safe_number(row.get("每日車價"), 0),
        "overtimeFee": safe_number(row.get("超時費"), 0),
        "extraMileageFee": safe_number(row.get("超公里費"), 0),
        "driverLunchFee": safe_number(row.get("司機午餐費"), 0),
        "driverDinnerFee": safe_number(row.get("司機晚餐費"), 0),
        "driverAccommodationFee": safe_number(row.get("司機住宿費"), 0),
    }


def build_hotel_payload(row: Mapping[str, Any]) -> dict[str, Any]:
    return {
        "name": safe_str(row.get("名稱")),
        "websiteUrl": safe_str(row.get("官網連結")),
        "description": safe_str(row.get("備註")),
        "regionCode": safe_str(row.get("地區編碼")),
    }


@dataclass(frozen=True)
class SheetSpec:
    """Declarative mapping between an Excel worksheet and a Strapi endpoint."""

    sheet_name: str
    endpoint: str
    key_column: str
    key_field_strapi: str
    builder: Callable[[Mapping[str, Any]], dict[str, Any]]


SHEET_SPECS: dict[str, SheetSpec] = {
    "景點": SheetSpec(
        sheet_name="景點",
        endpoint="attractions",
        key_column="名稱",
        key_field_strapi="name",
        builder=build_attraction_payload,
    ),
    "餐食": SheetSpec(
        sheet_name="餐食",
        endpoint="meals",
        key_column="名稱",
        key_field_strapi="name",
        builder=build_meal_payload,
    ),
    "交通": SheetSpec(
        sheet_name="交通",
        endpoint="transportations",
        key_column="內部零件名稱",
        key_field_strapi="name",
        builder=build_transport_payload,
    ),
    "住宿": SheetSpec(
        sheet_name="住宿",
        endpoint="hotels",
        key_column="名稱",
        key_field_strapi="name",
        builder=build_hotel_payload,
    ),
}


def _find_target_column_indices(ws: Any, headers: Mapping[str, str]) -> dict[str, int]:
    header_row = {
        clean_column_name(ws.cell(row=1, column=col).value): col
        for col in range(1, ws.max_column + 1)
        if ws.cell(row=1, column=col).value is not None
    }
    indices: dict[str, int] = {}
    for logical_name, clean_header in headers.items():
        if clean_header not in header_row:
            raise ValueError(f"目標工作表缺少必要欄位: {clean_header}")
        indices[logical_name] = header_row[clean_header]
    return indices


def transfer_excel_attractions(
    source_path: Path,
    target_path: Path,
    output_path: Path,
    *,
    area_code_map: Mapping[str, str] = AREA_CODE_MAP,
    dry_run: bool = False,
) -> ExecutionReport:
    """Transform regional pricing sheets into the standardized item database Excel."""
    report = ExecutionReport(stage="Stage 0 - Excel 格式轉換")
    src_wb = load_workbook(source_path, data_only=False)
    tgt_wb = load_workbook(target_path)

    if "景點" not in tgt_wb.sheetnames:
        raise ValueError("目標範本缺少「景點」工作表")
    tgt_ws = tgt_wb["景點"]

    target_cols = _find_target_column_indices(
        tgt_ws,
        {
            "name": "名稱",
            "cost": "成本",
            "website": "官網連結",
            "description": "描述",
            "region_code": "地區編碼",
        },
    )

    next_row = tgt_ws.max_row + 1
    while next_row > 2 and all(
        tgt_ws.cell(row=next_row - 1, column=c).value is None
        for c in target_cols.values()
    ):
        next_row -= 1

    for sheet_name in src_wb.sheetnames:
        ws = src_wb[sheet_name]
        if ws.max_row < 3:
            continue

        area_code = area_code_map.get(sheet_name, "")
        col_map = {
            safe_str(ws.cell(row=2, column=col).value): col
            for col in range(1, ws.max_column + 1)
            if safe_str(ws.cell(row=2, column=col).value)
            in {"景點名稱", "景點料金", "景點官網"}
        }
        if "景點名稱" not in col_map:
            logger.warning("工作表「%s」第 2 列缺少「景點名稱」欄位，略過", sheet_name)
            continue

        for row_idx in range(3, ws.max_row + 1):
            name_cell = ws.cell(row=row_idx, column=col_map["景點名稱"])
            name_val = safe_str(name_cell.value)
            if not name_val:
                report.record_skipped()
                continue

            comment_text = safe_str(name_cell.comment.text) if name_cell.comment else ""
            cost_val = (
                safe_number(ws.cell(row=row_idx, column=col_map["景點料金"]).value, 0)
                if "景點料金" in col_map
                else 0
            )
            url_val = (
                safe_str(ws.cell(row=row_idx, column=col_map["景點官網"]).value)
                if "景點官網" in col_map
                else ""
            )

            tgt_ws.cell(row=next_row, column=target_cols["name"]).value = name_val
            if comment_text:
                tgt_ws.cell(
                    row=next_row, column=target_cols["description"]
                ).value = comment_text
            tgt_ws.cell(row=next_row, column=target_cols["cost"]).value = cost_val
            tgt_ws.cell(row=next_row, column=target_cols["website"]).value = url_val
            tgt_ws.cell(
                row=next_row, column=target_cols["region_code"]
            ).value = area_code

            logger.debug(
                "[%s] %s | cost=%s | region=%s",
                sheet_name,
                name_val,
                cost_val,
                area_code,
            )
            next_row += 1
            report.record_created()

    if not dry_run:
        output_path.parent.mkdir(parents=True, exist_ok=True)
        tgt_wb.save(output_path)
        logger.info("已輸出轉換檔案至: %s", output_path)
    else:
        logger.info("[DRY-RUN] 模擬完成，未寫入檔案: %s", output_path)

    return report
