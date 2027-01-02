"""Run with --write after editing inline scripts. Default verifies policy coverage."""
from pathlib import Path
import re,hashlib,base64,sys
root=Path(__file__).resolve().parents[1]
def policy(s):
 hashes=[]
 for attrs,script in re.findall(r'<script\b([^>]*)>(.*?)</script>',s,re.S|re.I):
  if 'src=' not in attrs and 'application/ld+json' not in attrs and script.strip():
   hashes.append("'sha256-"+base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()+"'")
 return '; '.join(["default-src 'none'", "script-src 'self'"+''.join(' '+x for x in hashes),"script-src-attr 'none'","style-src 'self' 'unsafe-inline' https://fonts.googleapis.com","font-src 'self' https://fonts.gstatic.com","img-src 'self' data: blob:","media-src 'self' blob:","connect-src 'self'","worker-src 'self'","manifest-src 'self'","form-action 'self'","base-uri 'none'","object-src 'none'","frame-src 'none'","upgrade-insecure-requests"])
def secure(s):
 s=re.sub(r'<meta http-equiv="Content-Security-Policy" content="[^"]*">\n<meta name="referrer" content="no-referrer">\n','',s)
 tag='<meta http-equiv="Content-Security-Policy" content="'+policy(s)+'">\n<meta name="referrer" content="no-referrer">\n'
 m=re.search('<meta [^>]*charset=[^>]*>',s,re.I)
 return s[:m.end()]+tag+s[m.end():]
if __name__=='__main__':
 pages=list(root.rglob('*.html'))
 for p in pages:
  s=p.read_text()
  target=secure(s)
  if '--write' in sys.argv:p.write_text(target)
  elif target!=s:raise SystemExit('Refresh security policy on '+str(p))
 print(len(pages),'HTML policies checked')
