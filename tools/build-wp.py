#!/usr/bin/env python3
"""Genera el plugin WordPress «Album Mariage» a partir del módulo web de MARRIAGE.html (fuente única)."""
import os,re,zipfile
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s=open(os.path.join(R,'MARRIAGE.html'),encoding='utf-8').read()
def cut(a,b):
  i=s.index(a);j=s.index(b,i);return s[i:j]
css=cut('/* ═══ página web (base estructural) ═══ */','/* ═══ fin web css ═══ */')
html=cut('<div id="web">','<!--/web-->')
js=cut('/* ═══ página web: diseño completo de Meta AI','/* ═══ fin web js ═══ */')
D=os.path.join(R,'wordpress','album-mariage')
open(os.path.join(D,'assets','web.css'),'w',encoding='utf-8').write(css+'\n#web{display:block}\n')
open(os.path.join(D,'assets','web.html'),'w',encoding='utf-8').write(html)
open(os.path.join(D,'assets','web.js'),'w',encoding='utf-8').write(js)
z=os.path.join(R,'wordpress','album-mariage.zip')
with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as f:
  for root,_,files in os.walk(D):
    for n in files:
      fp=os.path.join(root,n);f.write(fp,os.path.relpath(fp,os.path.join(R,'wordpress')))
print('ok',z,os.path.getsize(z))
