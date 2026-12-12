# Fixtures for att61.mjs: real-shaped Mac/iOS apps, a big app zip, a project folder. usage: python3 fixtures61.py <dir>
import os,sys,json,struct,zipfile,plistlib,shutil
D=sys.argv[1];shutil.rmtree(D,ignore_errors=True);os.makedirs(D)
def put(p,b):
    p=os.path.join(D,p);os.makedirs(os.path.dirname(p),exist_ok=True)
    open(p,'wb').write(b if isinstance(b,bytes) else b.encode())
def fat(*cpus):
    h=struct.pack('>II',0xCAFEBABE,len(cpus))+b''.join(struct.pack('>IIIII',c,0,4096*(i+1),4096,12) for i,c in enumerate(cpus))
    return h+b'\0'*(8192-len(h))
ARM,X86=0x0100000C,0x01000007
# Foo.app — Electron, universal, binary plist
C='Foo.app/Contents/'
put(C+'Info.plist',plistlib.dumps({'CFBundleName':'Foo','CFBundleDisplayName':'Foo Studio','CFBundleIdentifier':'com.example.foo','CFBundleExecutable':'Foo',
  'CFBundleShortVersionString':'3.4.1','CFBundleVersion':'3401','LSMinimumSystemVersion':'12.0','LSApplicationCategoryType':'public.app-category.developer-tools',
  'NSMicrophoneUsageDescription':'Foo listens when you dictate.','NSAppleEventsUsageDescription':'Foo automates Finder.',
  'CFBundleDocumentTypes':[{'CFBundleTypeName':'Foo Project','CFBundleTypeExtensions':['fooproj']}],
  'CFBundleURLTypes':[{'CFBundleURLSchemes':['foo']}],'NSHumanReadableCopyright':'© Example'},fmt=plistlib.FMT_BINARY))
put(C+'MacOS/Foo',fat(ARM,X86))
put(C+'Frameworks/Electron Framework.framework/Versions/A/Electron Framework',b'\xcf\xfa\xed\xfe'+b'\0'*60)
put(C+'Frameworks/Sparkle.framework/Versions/B/Sparkle',b'\xcf\xfa\xed\xfe'+b'\0'*60)
put(C+'Frameworks/Foo Helper.app/Contents/Info.plist',plistlib.dumps({'CFBundleName':'Foo Helper'}))
pkg=json.dumps({'name':'foo-studio','version':'3.4.1','main':'main.js','dependencies':{'sqlite3':'^5','electron-updater':'^6'}}).encode()
main=b'console.log("hi")'
hdr=json.dumps({'files':{'main.js':{'size':len(main),'offset':'0'},'package.json':{'size':len(pkg),'offset':str(len(main))}}}).encode()
jl=len(hdr);padded=jl+(-jl%4);hp=struct.pack('<II',4+padded,jl)+hdr+b'\0'*(padded-jl)
put(C+'Resources/app.asar',struct.pack('<II',4,len(hp))+hp+main+pkg)
for l in ['en','fr','de','Base']:put(C+'Resources/%s.lproj/Localizable.strings'%l,'"a"="b";')
put(C+'_CodeSignature/CodeResources','<plist/>')
def zipdir(src,out,method=zipfile.ZIP_DEFLATED,prefix=''):
    with zipfile.ZipFile(os.path.join(D,out),'w',method) as z:
        for r,_,fs in os.walk(os.path.join(D,src)):
            for f in fs:
                full=os.path.join(r,f);z.write(full,prefix+os.path.relpath(full,D))
zipdir('Foo.app','Foo.app.zip')
# Bar.ipa — iOS, XML plist, thin arm64
put('ipa/Payload/Bar.app/Info.plist',plistlib.dumps({'CFBundleName':'Bar','CFBundleExecutable':'Bar','CFBundleIdentifier':'com.example.bar','MinimumOSVersion':'17.0','UIDeviceFamily':[1,2],'NSCameraUsageDescription':'Scan codes.'},fmt=plistlib.FMT_XML))
put('ipa/Payload/Bar.app/Bar',struct.pack('<II',0xFEEDFACF,ARM)+b'\0'*56)
with zipfile.ZipFile(os.path.join(D,'Bar.ipa'),'w',zipfile.ZIP_DEFLATED) as z:
    for r,_,fs in os.walk(os.path.join(D,'ipa')):
        for f in fs:full=os.path.join(r,f);z.write(full,os.path.relpath(full,os.path.join(D,'ipa')))
# Big.app.zip — 260 MB stored, Intel only: must be read from the index, not loaded
with zipfile.ZipFile(os.path.join(D,'Big.app.zip'),'w',zipfile.ZIP_STORED) as z:
    z.writestr('Big.app/Contents/Info.plist',plistlib.dumps({'CFBundleName':'Big','CFBundleExecutable':'Big','CFBundleShortVersionString':'1.0'}))
    z.writestr('Big.app/Contents/MacOS/Big',struct.pack('<II',0xFEEDFACF,X86)+b'\0'*56)
    with z.open('Big.app/Contents/Resources/blob.bin','w',force_zip64=True) as w:
        chunk=b'\x5a'*(1<<20)
        for _ in range(260):w.write(chunk)
# a project folder, a plain zip, a disk image
put('proj/README.md','# Proj\nA small project.');put('proj/src/app.js','export const answer = 42;\n');put('proj/node_modules/x/index.js','junk')
zipdir('proj','plain.zip')
put('disk.dmg',os.urandom(4096))
print('ok',D)
