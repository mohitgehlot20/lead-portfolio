import unittest
from decimal import Decimal
from rotation_planner import Consumer, plan, rollback
from slo_budget import evaluate

class RotationTest(unittest.TestCase):
    def test_waves_and_rollback(self):
        waves = plan([Consumer('b',('root',)), Consumer('root'), Consumer('a',('root',)),Consumer('c',('a','b'))])
        self.assertEqual(waves,(('root',),('a','b'),('c',)))
        self.assertEqual(rollback(waves,2),(('a','b'),('root',)))
    def test_invalid(self):
        for data in [[Consumer('a',('b',))],[Consumer('a',('b',)),Consumer('b',('a',))],[Consumer('a'),Consumer('a')]]:
            with self.assertRaises(ValueError): plan(data)
        with self.assertRaises(ValueError): rollback((),1)

class BudgetTest(unittest.TestCase):
    def test_budget(self):
        x=evaluate(100_000,350,'0.999')
        self.assertEqual((x.allowed_errors,x.remaining_errors,x.burn_multiple),(100,-250,Decimal('3.5')))
    def test_zero_requests(self):
        self.assertIsNone(evaluate(0,0,'0.99').burn_multiple)
    def test_invalid(self):
        for args in [(1,2,'0.99'),(1,0,'1'),(1,0,'NaN')]:
            with self.assertRaises(ValueError): evaluate(*args)

if __name__=='__main__': unittest.main()
