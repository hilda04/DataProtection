import os,json,sys,types,uuid
class DB:
 rows={}
 def key(self,x):return x['pk']['S'],x['sk']['S']
 def get_item(self,Key,**kw):return {'Item':self.rows.get(self.key(Key),{})}
 def put_item(self,Item,**kw):self.rows[self.key(Item)]=Item
 def query(self,ExpressionAttributeValues,**kw):return {'Items':[x for (u,s),x in self.rows.items() if u==ExpressionAttributeValues[':u']['S'] and s.startswith('risk#')]}
sys.modules['boto3']=types.SimpleNamespace(client=lambda s:DB())
os.environ.update(TABLE='test',BUCKET='test')
api={}
exec(json.load(open('accounts.json'))['Resources']['Fn']['Properties']['Code']['ZipFile'],api)
users=[str(uuid.uuid4()) for _ in range(2)]
users.append(str(uuid.uuid4()))
def check(i,op,status=200,**kw):
 out=api['risk_tool']({'S':'USER#'+users[i]},users[i],str(i)+'@example.invalid',dict(op='risk'+op,**kw))
 assert out['statusCode']==status
 return json.loads(out['body'])
d=dict(name='Clinic',kind='Project risk',org='Clinic',lead='QA',date='2026-12-23',background='Portal',objectives='Booking',emails='1@example.invalid,2@example.invalid',suggestions=[],risks=[dict(owner='IT',responsible='SM',due='2027-02-01',risk='Loss',action='Review',p='4',i='5',rp='2',ri='3')])
a=check(0,'Save',data=d,version=0,submit=True)
key=dict(id=a['meta']['id'],owner=users[0])
sign=dict(**key,name='QA',role='IT',comment='',consent=True)
check(0,'Sign',403,**sign,version=1,decision='Approve')
assert check(1,'Sign',**sign,version=1,decision='Approve')['meta']['state']=='Pending'
check(1,'Sign',403,**sign,version=2,decision='Approve')
check(2,'Sign',409,**sign,version=1,decision='Approve')
assert check(2,'Sign',**sign,version=2,decision='Return for changes')['meta']['state']=='Returned'
check(0,'Save',403,**key,data=d,version=3)
a=check(0,'Save',data=d,version=0,submit=True)
key['id']=a['meta']['id']
check(0,'Withdraw',**key,version=1)
check(1,'Read',403,**key)
print('PASS multiple reviewers, version conflicts, return, lock and withdrawal')
