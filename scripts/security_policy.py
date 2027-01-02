"""Run with --write after editing inline scripts. Default verifies policy coverage."""
from pathlib import Path
import re,hashlib,base64,sys
root=Path(__file__).resolve().parents[1]
from functools import lru_cache
@lru_cache(None)
def asset(path):
 file=(root/path.lstrip('/')).resolve()
 if not file.is_relative_to(root/'assets') or file.suffix!='.js':
  raise ValueError('Only local JS assets are expected: '+path)
 digest=hashlib.sha384(file.read_bytes()).digest()
 return path+'?v='+digest.hex()[:16], 'sha384-'+base64.b64encode(digest).decode()

def external(m):
 tag=m.group()
 src=re.search(r'\bsrc="([^"]+)"',tag)
 if not src:return tag
 url,sri=asset(src[1].split('?')[0])
 tag=re.sub(r' integrity="[^"]+"','',tag)
 return tag.replace(src[0],f'src="{url}" integrity="{sri}"')

def dynamic_assets(write):
 for name,var,url in [('main','discovery','/assets/js/explore.js')]+[(n,'s','/assets/vendor/xlsx-0.20.3.full.min.js') for n in ['org','comp','hub']]:
  path=root/'assets/js'/(name+'.js')
  src=path.read_text()
  version,sri=asset(url)
  pattern=rf"(?:{var}\.integrity='[^']+';)?{var}\.src='{re.escape(url)}(?:\?[^']*)?'"
  fixed,n=re.subn(pattern,f"{var}.integrity='{sri}';{var}.src='{version}'",src)
  if n!=1:raise SystemExit('Review dynamic asset loading in '+str(path))
  if write:path.write_text(fixed)
  elif src!=fixed:raise SystemExit('Refresh asset integrity in '+str(path))

# Client-side fallback for static hosting. The edge should still deny framing.
shield='<link id="frame-shield" rel="stylesheet" href="/assets/css/frame-shield.css"><script src="/assets/js/frame-shield.js"></script><noscript><link rel="stylesheet" href="/assets/css/no-script.css"></noscript>'
def policy(s):
 hashes=[]
 for attrs,script in re.findall(r'<script\b([^>]*)>(.*?)</script>',s,re.S|re.I):
  if 'src=' not in attrs and 'application/ld+json' not in attrs and script.strip():
   hashes.append("'sha256-"+base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()+"'")
 return '; '.join(["default-src 'none'", "script-src 'self'"+''.join(' '+x for x in hashes),"script-src-attr 'none'","style-src 'self' 'unsafe-inline' https://fonts.googleapis.com","font-src 'self' https://fonts.gstatic.com","img-src 'self' data: blob:","media-src 'self' blob:","connect-src 'self'","worker-src 'self'","manifest-src 'self'","form-action 'self'","base-uri 'none'","object-src 'none'","frame-src 'none'","upgrade-insecure-requests"])
def secure(s,p):
 s=re.sub(r'<link id="frame-shield".*?</noscript>','',s)
 if 'tools' in p.parts or 'projects' in p.parts:
  s=s.replace('</head>',shield+'</head>',1)
 s=re.sub(r'<script\b[^>]*>',external,s)
 s=re.sub(r'<meta http-equiv="Content-Security-Policy" content="[^"]*">\n<meta name="referrer" content="no-referrer">\n','',s)
 tag='<meta http-equiv="Content-Security-Policy" content="'+policy(s)+'">\n<meta name="referrer" content="no-referrer">\n'
 m=re.search('<meta [^>]*charset=[^>]*>',s,re.I)
 return s[:m.end()]+tag+s[m.end():]
if __name__=='__main__':
 dynamic_assets('--write' in sys.argv)
 pages=list(root.rglob('*.html'))
 for p in pages:
  s=p.read_text()
  target=secure(s,p)
  if '--write' in sys.argv:p.write_text(target)
  elif target!=s:raise SystemExit('Refresh security policy on '+str(p))
 print(len(pages),'HTML policies checked')
