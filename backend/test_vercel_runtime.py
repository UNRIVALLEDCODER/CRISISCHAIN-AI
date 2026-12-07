import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


class VercelRuntimeTests(unittest.TestCase):
    def test_app_import_uses_writable_temporary_cache_directory(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            env = os.environ.copy()
            env.update(
                {
                    "VERCEL": "1",
                    "TMPDIR": temp_dir,
                    "TEMP": temp_dir,
                    "TMP": temp_dir,
                }
            )
            result = subprocess.run(
                [
                    sys.executable,
                    "-c",
                    "import main; print(type(main.app).__name__); print(main.DATA_DIR)",
                ],
                cwd=Path(__file__).resolve().parent,
                env=env,
                check=True,
                capture_output=True,
                text=True,
            )

            output = result.stdout.splitlines()
            self.assertEqual(output[0], "FastAPI")
            self.assertEqual(Path(output[1]), Path(temp_dir) / "crisischain-ai")
            self.assertTrue((Path(temp_dir) / "crisischain-ai").is_dir())


if __name__ == "__main__":
    unittest.main()
