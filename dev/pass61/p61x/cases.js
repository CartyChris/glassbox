  add({id:'mac-app-read-not-run',sub:'attachments',uses:['att61Plist','att61Arch'],
    what:'a Mac app is read from its Info.plist (binary or XML) and its executable header: name, version, permissions and chips, never run',
    run:()=>{const bin=Uint8Array.from(atob('YnBsaXN0MDDWAQIDBAUGBwgJCgsPU0JpZ1xDRkJ1bmRsZU5hbWVfEBpDRkJ1bmRsZVNob3J0VmVyc2lvblN0cmluZ18QFkxTTWluaW11bVN5c3RlbVZlcnNpb25RTl8QHE5TTWljcm9waG9uZVVzYWdlRGVzY3JpcHRpb24SAAERcFNGb29TMi4xVDEyLjCjDA0OEAEJI0AEAAAAAAAAW1RvIGhlYXIgeW91CBUZJkNcXn2ChoqPk5WWnwAAAAAAAAEBAAAAAAAAABAAAAAAAAAAAAAAAAAAAACr'),c=>c.charCodeAt(0));
      const p=g.att61Plist(bin),x=g.att61Plist(new TextEncoder().encode('<?xml version="1.0"?><plist version="1.0"><dict><key>CFBundleName</key><string>Bar</string><key>MinimumOSVersion</key><string>17.0</string><key>UIDeviceFamily</key><array><integer>1</integer><integer>2</integer></array></dict></plist>'));
      const fat=new Uint8Array(48);const dv=new DataView(fat.buffer);dv.setUint32(0,0xCAFEBABE);dv.setUint32(4,2);dv.setUint32(8,0x0100000C);dv.setUint32(28,0x01000007);
      return [p.CFBundleName,p.CFBundleShortVersionString,p.LSMinimumSystemVersion,p.N.join(','),p.NSMicrophoneUsageDescription,p.Big,x.CFBundleName,x.UIDeviceFamily.join(','),g.att61Arch(fat).join('+')].join('|');},
    expect:v=>v==='Foo|2.1|12.0|1,true,2.5|To hear you|70000|Bar|1,2|Apple silicon+Intel',
    antiWhat:'and an Intel-only program says so',
    anti:()=>{const t=new Uint8Array(8);const dv=new DataView(t.buffer);dv.setUint32(0,0xCFFAEDFE);dv.setUint32(4,0x01000007,true);return g.att61Arch(t).join();},antiExpect:v=>v==='Intel'});
