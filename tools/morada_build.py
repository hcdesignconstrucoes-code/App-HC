# Gera a pasta da Morada como site independente (para o Netlify): python3 tools/morada_build.py <destino>
import os, re, shutil, sys, json
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/morada-site'
API = 'https://app-hc-three.vercel.app'
if os.path.exists(D): shutil.rmtree(D)
os.makedirs(D + '/mobilia/img')
def fix(s):
    s = s.replace("fetch('/api/", "fetch('" + API + "/api/")
    s = s.replace("var API_M='/api/mobilia'", "var API_M='" + API + "/api/mobilia'")
    s = s.replace('/morada/manifest.json', '/manifest.json').replace('/morada/painel.webmanifest', '/painel.webmanifest')
    s = s.replace('/morada/icon-192.png', '/icon-192.png').replace('/morada/icon-512.png', '/icon-512.png')
    s = s.replace('href="/morada/painel"', 'href="/painel"').replace('href="/morada"', 'href="/"')
    s = s.replace("navigator.serviceWorker.register('/sw.js')", "navigator.serviceWorker.register('/sw.js',{scope:'/'})")
    return s
for src, dst in [('morada.html', 'index.html'), ('morada/painel.html', 'painel.html')]:
    open(D + '/' + dst, 'w').write(fix(open(R + '/' + src).read()))
for f in ['layout.js', 'deco.js', '3d.js', 'catalogo.js']:
    shutil.copy(R + '/mobilia/' + f, D + '/mobilia/' + f)
for f in os.listdir(R + '/mobilia/img'): shutil.copy(R + '/mobilia/img/' + f, D + '/mobilia/img/' + f)
for f in ['icon-192.png', 'icon-512.png']: shutil.copy(R + '/morada/' + f, D + '/' + f)
ICS = [{'src': '/icon-192.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': '/icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any maskable'}]
m = json.load(open(R + '/morada/manifest.json')); m.update({'id': '/', 'start_url': '/', 'scope': '/', 'icons': ICS}); json.dump(m, open(D + '/manifest.json', 'w'), ensure_ascii=False, indent=2)
p = json.load(open(R + '/morada/painel.webmanifest')); p.update({'id': '/painel', 'start_url': '/painel', 'scope': '/painel', 'icons': ICS}); json.dump(p, open(D + '/painel.webmanifest', 'w'), ensure_ascii=False, indent=2)
shutil.copy(R + '/config.js', D + '/config.js')  # só URL do Supabase e chave pública (anon)
open(D + '/sw.js', 'w').write("// Morada: service worker mínimo (só para poder instalar)\nself.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));self.addEventListener('fetch',()=>{});\n")
open(D + '/netlify.toml', 'w').write('[build]\n  publish = "."\n\n[[redirects]]\n  from = "/painel"\n  to = "/painel.html"\n  status = 200\n\n[[headers]]\n  for = "/*"\n  [headers.values]\n    X-Content-Type-Options = "nosniff"\n    Referrer-Policy = "strict-origin-when-cross-origin"\n')
left = [l for f in ['index.html', 'painel.html'] for l in re.findall(r"['\"](/(?:morada|api|mobilia)[^'\"]*)['\"]", open(D + '/' + f).read())]
print('ok', D, 'restos:', sorted(set(left))[:20])
