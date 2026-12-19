from pathlib import Path
import subprocess as sp,json,re,zipfile,pypdf,concurrent.futures,os
def extract(p):
 text=sp.run(['pdftotext','-layout',str(p),'-'],capture_output=True).stdout.decode(errors='replace')
 pages=[' '.join(x.split()) for x in text.split('\f')[:-1]]
 if not pages:raise ValueError(p.name)
 if sum(map(len,pages))<800:
  def ocr(n):
   im=sp.check_output(['pdftoppm','-gray','-scale-to','1600','-singlefile','-f',str(n+1),str(p)])
   return ' '.join(sp.check_output(['tesseract','stdin','stdout'],input=im,stderr=sp.DEVNULL,env=dict(os.environ,OMP_THREAD_LIMIT='1')).decode().split())
  with concurrent.futures.ThreadPoolExecutor(3) as pool:pages=list(pool.map(ocr,range(len(pages))))
 print(p.name,len(pages),sum(map(len,pages)),flush=True)
 return pages
if __name__=='__main__':
 files=sorted(Path('refs').glob('*.pdf'))
 assert len(files)==36,len(files)
 data={p.name:extract(p) for p in files}
 with zipfile.ZipFile('knowledge.zip','w',zipfile.ZIP_DEFLATED) as z:
  z.writestr('python/pages.json',json.dumps(data,ensure_ascii=False))
  for p in Path(pypdf.__file__).parent.rglob('*.py'):z.write(p,'python/'+str(p.relative_to(Path(pypdf.__file__).parent.parent)))
  import importlib.metadata as meta
  for p in meta.files('pypdf'):
   if 'LICENSE' in str(p):z.write(p.locate(),'python/pypdf-LICENSE')
