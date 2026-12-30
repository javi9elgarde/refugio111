"""Junta los lotes revisados (docs/muse/lote-*.json) en js/saber-data.js, que es lo que lee el Archivo.
   Uso: python3 docs/muse/montar.py   (y subir la versión en wiki.html)"""
import glob, json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
S = {}
for f in sorted(glob.glob(AQUI + '/lote-*.json')):
    for g in json.load(open(f, encoding='utf-8')):
        assert g['titulo'] not in S, 'repetido: ' + g['titulo']
        S[g['titulo']] = {
            'o': g['origen'],
            'c': [[c['texto'], c['fuente'], 1 if c['spoiler'] else 0] for c in sorted(g['curiosidades'], key=lambda c: c['spoiler'])],
            'x': [[c['juego'], c['anio'], c['por_que']] for c in g['conexiones']]}
with open(AQUI + '/../../js/saber-data.js', 'w', encoding='utf-8') as o:
    o.write('/* Generado por docs/muse/montar.py: no tocar a mano.\n   título de la Biblioteca → o: cómo nació · c: [curiosidad, fuente, destripa] · x: [juego, año, por qué] */\nwindow.GT_SABER = {\n')
    o.write(',\n'.join(json.dumps(k, ensure_ascii=False) + ':' + json.dumps(v, ensure_ascii=False, separators=(',', ':')) for k, v in S.items()))
    o.write('\n};\n')
print(len(S), 'juegos')
