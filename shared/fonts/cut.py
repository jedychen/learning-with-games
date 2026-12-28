import sys,os,json
from concurrent.futures import ProcessPoolExecutor
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
from fontTools.pens.boundsPen import BoundsPen
FD,OUT=sys.argv[1],sys.argv[2]
U=[*range(0x20,0x7f),*range(0xa0,0x180),*range(0x2010,0x2027),0x2030,0x2032,0x2033,0x2039,0x203a,0x2044,0x20ac,0x2122,0x2190,0x2191,0x2192,0x2193,0x2212,0x221a,0x2260,0x2264,0x2265]
FE='kern liga clig calt ccmp locl mark mkmk onum lnum pnum tnum smcp c2sc case frac numr dnom sups dlig rlig rvrn'.split()
J=[ # key, file, axis limits, style
('grot','Inter',{'wght':(400,900)},'normal'),('geo','Jost',{'wght':(400,800)},'normal'),('hum','Cabin',{'wdth':100},'normal'),
('old','EBGaramond',{'wght':(400,700)},'normal'),('old','EBGaramond-Italic',{'wght':(400,700)},'italic'),
('trans','LibreBaskerville',{},'normal'),('didone','BodoniModa',{'opsz':(11,96)},'normal'),('slab','Rokkitt',{'wght':(400,800)},'normal'),
('mono','IBMPlexMono-Regular',{},'normal'),('mono','IBMPlexMono-Medium',{},'normal'),('cond','LeagueGothic',{},'normal'),('script','PinyonScript-Regular',{},'normal')]
def one(j):
    k,n,lim,st=j; f=TTFont(f'{FD}/{n}.ttf')
    o=subset.Options(); o.layout_features=FE; o.flavor='woff2'; o.hinting=False; o.name_IDs=['*']; o.notdef_outline=True; o.drop_tables+=['DSIG']
    s=subset.Subsetter(o); s.populate(unicodes=U); s.subset(f)
    if lim: f=instancer.instantiateVariableFont(f,lim)
    fam='LWG '+k.capitalize(); nm=f['name']; it=' Italic' if st=='italic' else ''; md=' Medium' if n.endswith('Medium') else ''
    for r in list(nm.names):
        if r.nameID in (1,16): r.string=fam
        elif r.nameID in (3,4): r.string=fam+md+it
        elif r.nameID==6: r.string=(fam+md+it).replace(' ','')
        elif r.nameID in (25,): r.string=fam.replace(' ','')
    ax={a.axisTag:[a.minValue,a.maxValue] for a in f['fvar'].axes} if 'fvar' in f else {}
    upm=f['head'].unitsPerEm; cm=f.getBestCmap(); gs=f.getGlyphSet()
    def top(c):
        b=BoundsPen(gs); gs[cm[ord(c)]].draw(b); return b.bounds
    w={c:round(f['hmtx'][cm[ord(c)]][0]/upm,3) for c in map(chr,range(0x20,0x7f))}
    m=dict(face=k,style=st,source=n,axes=ax,cap=round(top('H')[3]/upm,3),x=round(top('x')[3]/upm,3),asc=round(top('d')[3]/upm,3),desc=round(top('p')[1]/upm,3),width=w)
    p=f'{OUT}/{k}{"-italic" if it else ""}{"-medium" if md else ""}.woff2'; f.flavor='woff2'; f.save(p); m['file']=os.path.basename(p); m['kb']=round(os.path.getsize(p)/1000,1); return m
if __name__=='__main__':
    with ProcessPoolExecutor(6) as e: M=list(e.map(one,J))
    json.dump(M,open(OUT+'/metrics.json','w'),indent=0)
    for m in M: print(m['file'],m['kb'],'KB',m['axes'],m['cap'],m['x'],m['asc'],m['desc'])
    print('total KB',sum(m['kb'] for m in M),'as text',round(sum(m['kb'] for m in M)*4/3))
