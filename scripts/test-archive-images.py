import importlib.util
import tempfile
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("archive_images", Path(__file__).with_name("archive-images.py"))
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

class ArchiveTests(unittest.TestCase):
    def test_archive(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            module.ROOT = root / "repo"
            module.ROOT.mkdir()
            destination = root / "backup"
            for name in ("a.png", "b.png"):
                (module.ROOT / name).write_bytes(b"fixture")
            entries = [dict(path=name, source="test fixture", rights_evidence="synthetic test", archive_authorized=True) for name in ("a.png", "b.png")]
            manifest = module.archive(entries, destination)
            self.assertEqual(manifest, module.archive(entries, destination))
            blobs = list((destination / "originals").glob("*/*"))
            self.assertEqual(len(blobs), 1)
            with self.assertRaises(ValueError):
                module.archive([dict(entries[0], archive_authorized=False)], destination)
            blobs[0].write_bytes(b"corrupt")
            with self.assertRaises(ValueError):
                module.archive(entries, destination)

if __name__ == "__main__":
    unittest.main()
