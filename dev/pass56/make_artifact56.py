# GlassBox.html → GlassBox-artifact.html: the Claude Artifact build (Claude on your plan, artifact-frame shims).
# The artifact host wraps the file in its own document skeleton, so the doctype goes; everything else stays in order.
import os,re,sys
W=os.path.dirname(os.path.abspath(__file__))+'/'
s=open(W+'GlassBox.html').read()
head=open(W+'p56x/art56-head.html').read()
s=re.sub(r'^\s*<!doctype html>\s*','',s,count=1,flags=re.I)
m=re.search(r'<head[^>]*>',s,re.I)
if not m: sys.exit('no <head>')
s=s[:m.end()]+'\n'+head+s[m.end():]
s,n=re.subn(r'<title>[^<]*</title>','<title>GlassBox Jet for Claude</title>',s,count=1)
if n!=1: sys.exit('no <title>')
if s.find('<title>')>8000: sys.exit('title past the first 8 KB')
open(W+'GlassBox-artifact.html','w').write(s)
print('wrote GlassBox-artifact.html',len(s.encode()))
