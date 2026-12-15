"""Generate synthetic Excel workbooks and sample images for ETL demo & testing."""

from __future__ import annotations

import argparse
from pathlib import Path

from openpyxl import Workbook
from openpyxl.comments import Comment
from PIL import Image, ImageDraw


def generate_sample_assets(output_dir: Path) -> dict[str, Path]:
    """Create sanitized sample source Excel, template Excel, and sample images."""
    output_dir.mkdir(parents=True, exist_ok=True)

    source_xlsx = output_dir / "source_attractions_pricing.xlsx"
    template_xlsx = output_dir / "item_database_template.xlsx"
    images_dir = output_dir / "images"
    images_dir.mkdir(parents=True, exist_ok=True)

    # 1. Source pricing workbook with regional sheets and cell comments
    src_wb = Workbook()
    ws_sapporo = src_wb.active
    ws_sapporo.title = "札幌定山溪"
    ws_sapporo.append(["示範地區料金表（非真實業務資料）"])
    ws_sapporo.append(["景點名稱", "景點料金", "景點官網"])
    ws_sapporo.append(["示範時計台", 200, "https://example.com/clock-tower"])
    ws_sapporo["A3"].comment = Comment("經典木造建築地標（示範備註）", "DemoAuthor")
    ws_sapporo.append(["北海道示範公園", 0, "https://example.com/demo-park"])

    ws_tokyo = src_wb.create_sheet(title="東京川越")
    ws_tokyo.append(["關東示範料金表"])
    ws_tokyo.append(["景點名稱", "景點料金", "景點官網"])
    ws_tokyo.append(["淺草示範雷門", "1,500", "https://example.com/asakusa-demo"])
    ws_tokyo["A3"].comment = Comment("包含團體預約導覽費", "DemoAuthor")
    src_wb.save(source_xlsx)

    # 2. Target standardized item database template workbook
    tgt_wb = Workbook()
    ws_attr = tgt_wb.active
    ws_attr.title = "景點"
    ws_attr.append(
        [
            "名稱\n[文字]",
            "成本\n[數字]",
            "官網連結\n[文字]",
            "描述\n[文字]",
            "地區編碼\n[請見地區編碼分頁]",
        ]
    )
    ws_attr.append(["櫻花展望台", 800, "https://example.com/sakura", "春季賞櫻名所", "JP11"])

    ws_meal = tgt_wb.create_sheet(title="餐食")
    ws_meal.append(["名稱\n[文字]", "成本\n[數字]", "官網連結\n[文字]", "備註\n[文字]", "地區編碼"])
    ws_meal.append(["札幌成吉思汗示範餐廳", 3500, "https://example.com/meal", "含飲料暢飲", "JP11"])

    ws_trans = tgt_wb.create_sheet(title="交通")
    ws_trans.append(
        [
            "內部零件名稱",
            "外部顯示名稱",
            "每日車價",
            "超時費",
            "超公里費",
            "司機午餐費",
            "司機晚餐費",
            "司機住宿費",
        ]
    )
    ws_trans.append(["DEMO-HIACE-10", "示範 10 人座包車", 65000, 5000, 300, 1500, 2000, 8000])

    ws_hotel = tgt_wb.create_sheet(title="住宿")
    ws_hotel.append(["名稱\n[文字]", "官網連結\n[文字]", "備註\n[文字]", "地區編碼"])
    ws_hotel.append(["札幌示範溫泉飯店", "https://example.com/hotel", "一泊二食方案", "JP11"])
    tgt_wb.save(template_xlsx)

    # 3. Synthetic sample images with seasonal suffix formatting
    samples = [
        ("示範時計台(春).jpg", (72, 149, 239)),
        ("示範時計台(冬).jpg", (49, 130, 206)),
        ("櫻花展望台.png", (237, 137, 54)),
    ]
    for filename, color in samples:
        img = Image.new("RGB", (320, 200), color)
        draw = ImageDraw.Draw(img)
        draw.rectangle([20, 20, 300, 180], outline=(255, 255, 255), width=4)
        draw.text((40, 90), "SAMPLE DEMO IMAGE", fill=(255, 255, 255))
        img.save(images_dir / filename)

    return {
        "source_xlsx": source_xlsx,
        "template_xlsx": template_xlsx,
        "images_dir": images_dir,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="產生脫敏的 ETL 示範 Excel 與圖片資料。")
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=Path(__file__).resolve().parent / "output",
        help="輸出資料夾路徑",
    )
    args = parser.parse_args()
    paths = generate_sample_assets(args.output_dir)
    for label, path in paths.items():
        print(f"Generated {label}: {path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
