import unittest
from evidence import Fact, assess, simulate

policy = Fact("applications", "Policy p.4", 12)
actual = Fact("applications", "Procedure p.8", None)


class Retention(unittest.TestCase):
    def test_missing(self):
        self.assertEqual(assess(policy, [Fact("payroll", "HR", 12)])["status"], "missing")

    def test_conflict(self):
        result = assess(policy, [actual, Fact("applications", "Record", 12)])
        self.assertEqual(result["conflicts"], ["Procedure p.8"])

    def test_simulation(self):
        records = [actual]
        result = simulate(policy, records, actual.source, 12)
        self.assertEqual(result["before"]["status"], "contradicted")
        self.assertEqual(result["proposed"]["status"], "consistent")
        self.assertIsNone(records[0].months)

    def test_invalid(self):
        for value in [-1, True, "12"]:
            with self.assertRaises(ValueError):
                Fact("applications", "Record", value)

    def test_ambiguous(self):
        with self.assertRaises(ValueError):
            simulate(policy, [actual, actual], actual.source, 12)
