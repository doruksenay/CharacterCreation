from collections import Counter
import csv,sys,hashlib
path=sys.argv[1]
print(hashlib.sha256(open(path,'rb').read()).hexdigest())
data=[x for x in csv.DictReader(open(path,encoding="utf-8-sig")) if x['Name'].strip() and int(x['EquipSlotCategory']) and int(x['ModelMain'])]
for n,slots in [('all',None),('main',[1,13,14]),('head',[3]),('chest',[4]),('legs',[7]),('feet',[8])]:
 d=[x for x in data if not slots or int(x['EquipSlotCategory']) in slots]
 print(n,len(d),len(set(x['ModelMain'] for x in d)),Counter(x['EquipRestriction'] for x in d),Counter(x['DyeCount'] for x in d))
for x in data:
 if x['#'] in ('2983','2984','2985','2987') or x['Name'] in ['Bronze Longsword','Weathered Shortsword','Iron Cuirass']:
  print([x[k] for k in ['#','Name','EquipSlotCategory','EquipRestriction','ModelMain','DyeCount']])
