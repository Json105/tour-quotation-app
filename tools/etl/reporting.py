"""Execution counters and structured summary reporting for ETL runs."""

from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class ExecutionReport:
    """Tracks per-run outcome counts and error details for CLI exit status."""

    stage: str
    processed: int = 0
    created: int = 0
    updated: int = 0
    skipped: int = 0
    failed: int = 0
    errors: list[str] = field(default_factory=list)

    def record_created(self) -> None:
        self.processed += 1
        self.created += 1

    def record_updated(self) -> None:
        self.processed += 1
        self.updated += 1

    def record_skipped(self) -> None:
        self.processed += 1
        self.skipped += 1

    def record_failed(self, message: str) -> None:
        self.processed += 1
        self.failed += 1
        self.errors.append(message)

    @property
    def exit_code(self) -> int:
        return 1 if self.failed > 0 or self.errors else 0

    def format_summary(self) -> str:
        lines = [
            f"=== {self.stage} 執行摘要 ===",
            f"處理總筆數: {self.processed}",
            f"新增: {self.created} | 更新: {self.updated} | 略過: {self.skipped} | 失敗: {self.failed}",
        ]
        if self.errors:
            lines.append("錯誤明細:")
            lines.extend(f"  - {err}" for err in self.errors)
        return "\n".join(lines)
