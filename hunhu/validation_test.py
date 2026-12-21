"""Run offline against the same inline Lambda source as CloudFormation."""
import json, datetime, re, pathlib, unittest
src=json.loads((pathlib.Path(__file__).parent/'accounts.json').read_text())['Resources']['Fn']['Properties']['Code']['ZipFile']
exec(src[src.index('def file_org'):src.index('def tool(')])
class Checks(unittest.TestCase):
 def test_client(self):
  self.assertEqual(file_org('a'*32+'-org'+'b'*32+'.pdf'),'b'*32)
  self.assertEqual(file_org('a'*32+'-source.pdf'),'')
 def test_decision(self):
  v=['Adults','Phone','HR','Zimbabwe','6','yes']
  x={k:'Evidence' for k in 'purpose necessity harm controls lead model inputs bias human monitor'.split()}
  x.update(decision='Accept',review='2029-01-10',remaining='4',effect='5',likelihood='4',severity='5')
  with self.assertRaises(ValueError):validate_impact({'impact':x},v)
  x.update(remaining='2')
  validate_impact({'impact':x},v)
  with self.assertRaises(ValueError):validate_impact({'impact':x},['Children']+v[1:])
  del x['model']
  with self.assertRaises(ValueError):validate_impact({'impact':x},v)
 def test_closures(self):
  for kind,d,key,bad in [
   ('Incident',dict(aware='2026-12-01T15:30',filing='2026-12-01T17:00',scope='Records',contain='Isolated',level='Yes',notify='Ref 1',report='Ref 2'),'filing','2026-11-30T10:15'),
   ('Supplier review',dict(supplier='S',country='ZW',contract='Confirmed',controls='A',transfer='Local',verdict='Approved'),'contract','Missing'),
   ('Retention review',dict(asset='A',trigger='2024-01-31',months='3',hold='No',method='M',proof='P'),'hold','Yes'),
   ('Individual request',dict(received='2026-12-01',right='Correction',identity='Verified',scope='A',outcome='Corrected',sent='2026-12-02'),'sent','2026-11-30')]:
   with self.subTest(kind=kind):
    validate_case(dict(type=kind,state='Closed',details=d))
    d[key]=bad
    with self.assertRaises(ValueError):validate_case(dict(type=kind,state='Closed',details=d))
if __name__=='__main__':unittest.main()
