"""Copies the game's code into the design system: components/bundle.js and components/bundle.css.
Run it after every change to weglos.css, rides.js, riders.js, scene.js or art/. The pictures travel inside bundle.js, so every preview works on its own."""
import base64, glob, json, os, re
here = os.path.dirname(os.path.abspath(__file__)); game = os.path.join(here, '..', '..'); out = os.path.join(here, 'components')
read = lambda name: open(os.path.join(game, name), encoding='utf-8').read()
names = ['Wordmark', 'Person', 'Stage', 'Mountain', 'Ride', 'Pylon', 'Button', 'ViewSwitch', 'AnswerLine', 'QuestionNumber', 'Suggestion', 'Verdict', 'SkyLabel', 'RoundRope', 'ShareCard', 'Example', 'RiderChoice', 'Rucksack']
art = {os.path.basename(f)[:-5]: 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode() for f in sorted(glob.glob(os.path.join(game, 'art', '*.webp')))}
head = '/* @ds-bundle: ' + json.dumps({'format': 4, 'namespace': 'Weglos', 'components': [{'name': n} for n in names]}) + ' */\n'
open(os.path.join(out, 'bundle.js'), 'w', encoding='utf-8').write(head + 'window.WEGLOS_ART = ' + json.dumps(art) + ';\n' + read('rides.js') + read('riders.js') + read('scene.js'))

css = read('weglos.css'); cut = lambda a, b: css[css.index(a):css.index(b)]
root = re.search(r':root\{(.*?)\n\}\n', css, re.S)[1]
for family in ('loud', 'type'): root = re.sub(rf'--{family}:(.*?);', lambda m: f'--{family}:var(--font-{family},{m[1]});', root)
font = re.search(r'https://fonts\.googleapis\.com/[^"]*', read('index.html'))[0]
open(os.path.join(out, 'bundle.css'), 'w', encoding='utf-8').write(f'''@import url("{font}");
/* The component rules of weglos.css in the game. Token values here are only defaults: tokens.json wins. */
@layer defaults{{:root{{{root}
}}}}
body{{margin:0;background:var(--snow);color:var(--ink);font:400 17px/1.32 var(--type)}}
''' + cut('*{box-sizing', 'body{position') + cut('h1,h2,p{margin', '.unseen') + cut('/* The person breathes', '/* Result: every ride') + cut('/* Writing on a touch screen', '/* Hardly any room') + cut('@keyframes appear', '@media (prefers') + '''.stage{display:block;width:100%;touch-action:pan-y;user-select:none;-webkit-user-select:none}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
''')
print({n: os.path.getsize(os.path.join(out, n)) // 1024 for n in ('bundle.js', 'bundle.css')}, 'KB')
