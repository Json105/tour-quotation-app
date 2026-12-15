"""End-to-end tests for synthetic sample generation, Stage 0 transform, and CLI dry-runs."""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path

from openpyxl import load_workbook

TOOLS_DIR = Path(__file__).resolve().parents[1]
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))

from etl.transformers import transfer_excel_attractions
from sample_data.generate_sample_data import generate_sample_assets


def _run_cli(script_name: str, args: list[str]) -> subprocess.CompletedProcess[str]:
    script_path = TOOLS_DIR / script_name
    return subprocess.run(
        [sys.executable, str(script_path), *args],
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=False,
    )


class TestPipelineEndToEnd:
    def test_stage0_transfer_maps_comments_and_region_codes(self, tmp_path: Path) -> None:
        assets = generate_sample_assets(tmp_path)
        output_xlsx = tmp_path / "merged_items.xlsx"

        report = transfer_excel_attractions(
            source_path=assets["source_xlsx"],
            target_path=assets["template_xlsx"],
            output_path=output_xlsx,
        )

        assert report.exit_code == 0
        assert report.created == 3
        assert output_xlsx.exists()

        wb = load_workbook(output_xlsx)
        ws = wb["景點"]
        rows = list(ws.iter_rows(min_row=2, values_only=True))
        # Row 2 from template + 3 imported rows = 4 rows
        assert len(rows) == 4
        assert rows[0][0] == "櫻花展望台"
        assert rows[1] == (
            "示範時計台",
            200,
            "https://example.com/clock-tower",
            "經典木造建築地標（示範備註）",
            "JP11",
        )
        assert rows[3] == (
            "淺草示範雷門",
            1500,
            "https://example.com/asakusa-demo",
            "包含團體預約導覽費",
            "JP31",
        )

    def test_all_cli_scripts_support_help(self) -> None:
        for script in (
            "0_transfer_data.py",
            "1_excel_importer_create.py",
            "2_excel_upload_pics.py",
            "3_excel_importer_image.py",
        ):
            res = _run_cli(script, ["--help"])
            assert res.returncode == 0, f"{script} --help failed: {res.stderr}"

    def test_all_cli_scripts_dry_run_end_to_end(self, tmp_path: Path) -> None:
        assets = generate_sample_assets(tmp_path)
        out_xlsx = tmp_path / "out.xlsx"

        r0 = _run_cli(
            "0_transfer_data.py",
            [
                "--source",
                str(assets["source_xlsx"]),
                "--target",
                str(assets["template_xlsx"]),
                "--output",
                str(out_xlsx),
                "--dry-run",
            ],
        )
        assert r0.returncode == 0, r0.stderr
        assert not out_xlsx.exists()

        r1 = _run_cli(
            "1_excel_importer_create.py",
            ["--file", str(assets["template_xlsx"]), "--all-sheets", "--dry-run"],
        )
        assert r1.returncode == 0, r1.stderr
        assert "新增: 4" in r1.stdout

        r2 = _run_cli(
            "2_excel_upload_pics.py",
            ["--images-dir", str(assets["images_dir"]), "--dry-run"],
        )
        assert r2.returncode == 0, r2.stderr
        assert "新增: 3" in r2.stdout

        r3 = _run_cli(
            "3_excel_importer_image.py",
            ["--images-dir", str(assets["images_dir"]), "--dry-run"],
        )
        assert r3.returncode == 0, r3.stderr
        assert "更新: 2" in r3.stdout
