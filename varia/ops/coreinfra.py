"""Private batch adapter. Run outside the web root with COREINFRA_API_KEY.
Default: list availability. --prepare N creates a paid draft for question N (1..40).
After adult review --approve N writes static approved lesson assets to --out only.
No learner input, progress, browser identifiers or account information is accepted.
"""
import argparse,json,os,pathlib,urllib.request,base64,re
P=pathlib.Path
parser=argparse.ArgumentParser()
group=parser.add_mutually_exclusive_group()
group.add_argument('--prepare',type=int,choices=range(1,41))
group.add_argument('--approve',type=int,choices=range(1,41))
parser.add_argument('--out',type=P)
args=parser.parse_args()
os.umask(0o077)
draft=P.home()/'.varia-drafts'
draft.mkdir(exist_ok=True,mode=0o700)
text='gpt-5.4-mini'
tts='gpt-4o-mini-tts'
def api(route,data=None):
 req=urllib.request.Request('https://hub.coreinfra.ai/openai/api/v1/'+route,data=json.dumps(data).encode() if data else None,headers={'Authorization':'Bearer '+os.environ['COREINFRA_API_KEY'],'Content-Type':'application/json'})
 with urllib.request.urlopen(req,timeout=80) as r:
  return r.read()
if args.approve:
 assert args.out and (args.out/'school.js').is_file()
 target=args.out/'lessons.js'
 current=json.loads(target.read_text().split('=',1)[1])
 for j in range(1,4):
  k=f'{args.approve-1}-{j}'
  current[k]={'text':(draft/(k+'.txt')).read_text(),'audio':'data:audio/mpeg;base64,'+base64.b64encode((draft/(k+'.mp3')).read_bytes()).decode()}
 tmp=target.with_suffix('.tmp')
 tmp.write_text('window.lessonsAI='+json.dumps(current))
 tmp.chmod(0o644)
 tmp.replace(target)
else:
 available={m['id'] for m in json.loads(api('models'))['data']}
 print('Catalog:',[m for m in [text,tts] if m in available])
 if args.prepare:
  if text not in available or tts not in available:raise SystemExit('Both models must be available.')
  i=args.prepare-1
  q=(P(__file__).resolve().parents[1]/'school.js').read_text().split(chr(96))[1].splitlines()[i].split('|')
  payload={'model':text,'store':False,'reasoning_effort':'low','max_completion_tokens':1200,'response_format':{'type':'json_object'},'messages':[{'role':'system','content':'Ты репетитор 4 класса. Дай две последовательные подсказки и правило для вопроса. По одному короткому предложению без ответа и без решения. JSON со строками first, second, rule.'},{'role':'user','content':' '.join([q[0],*q[4:]])}]}
  answer=json.loads(json.loads(api('chat/completions',payload))['choices'][0]['message']['content'])
  for j,name in enumerate(['first','second','rule'],1):
   s=answer[name]
   if not isinstance(s,str) or not 1<=len(s)<=240 or q[1].casefold() in s.casefold() or re.search('[<>]|https?:',s):raise ValueError('Review required')
   audio=api('audio/speech',{'model':tts,'input':s,'voice':'coral','response_format':'mp3'})
   if not (audio.startswith(b'ID3') or audio[:1]==b'\xff'):raise ValueError('Expected MP3')
   (draft/f'{i}-{j}.txt').write_text(s)
   (draft/f'{i}-{j}.mp3').write_bytes(audio)
   print(s)
  print('Review drafts before approval:',draft)
