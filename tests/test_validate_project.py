import tempfile
import unittest
from pathlib import Path

from scripts.validate_project import iter_project_json_files


class TestProjectJsonDiscovery(unittest.TestCase):
    def test_includes_managed_json_and_excludes_dependencies_and_generated_data(self):
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            managed_json = root / "docs" / "managed.json"
            managed_json.parent.mkdir()
            managed_json.write_text("{ invalid project JSON", encoding="utf-8")

            ignored_directories = (
                ".git",
                ".auth",
                ".browser-profile",
                ".local",
                ".playwright-cli",
                ".pytest_cache",
                ".superpowers",
                ".venv",
                "archive",
                "coverage",
                "dist",
                "midscene_run",
                "node_modules",
                "playwright-report",
                "test-results",
            )
            for directory in ignored_directories:
                ignored_json = root / directory / "package" / "invalid.json"
                ignored_json.parent.mkdir(parents=True)
                ignored_json.write_text("{ invalid third-party or generated JSON", encoding="utf-8")

            discovered = set(iter_project_json_files(root))

        self.assertEqual(discovered, {managed_json})


if __name__ == "__main__":
    unittest.main()
