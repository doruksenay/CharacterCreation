from pathlib import Path
here=Path(__file__).parent
exec((here/'foundation.py').read_text())
build('helm')
build('arms')
build('weapons')
build('mercan')
for o in list(hero.children):
 if o.name[0].isnumeric():
  o.name='M'+o.name[:2]+'_'+o.name.split('/')[-1].strip()
  shape_group(o,(.794,.827,1.104),(0,0,1.32))
if (here/'winter.py').exists():build('winter')
if (here/'legs.py').exists():build('legs')
build('cloth')
shape_group(root,(.801,.814,1.32),(0,0,.015))
build("pass")
build("ridge")
build('studio')
