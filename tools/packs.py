import base64,glob,json,os
A='/home/claude/kazakh-game/v2/audio/'
for n in range(1,31):
    fs=sorted(glob.glob(A+f'r{n}_*.mp3'))+([A+f'rmq_{i}.mp3' for i in range((n-1)*10+1,n*10+1) if os.path.exists(A+f'rmq_{i}.mp3')] if n<=10 else [])+sorted(glob.glob(A+f'a2r_{n}_*.mp3'))+sorted(glob.glob(A+f'b1r_{n}_*.mp3'))
    if fs:
        d={os.path.basename(f)[:-4]:base64.b64encode(open(f,'rb').read()).decode() for f in fs}
        open(f'/home/claude/packs/rpack_{n}.js','w').write('Object.assign(window.RP,'+json.dumps(d)+');')
    if n>=11:
        fk=sorted(glob.glob(A+f'a2k_{n}_*.mp3'))+sorted(glob.glob(A+f'b1k_{n}_*.mp3'))
        if fk:
            d={os.path.basename(f)[:-4]:base64.b64encode(open(f,'rb').read()).decode() for f in fk}
            open(f'/home/claude/packs/kpack_{n}.js','w').write('Object.assign(window.RP,'+json.dumps(d)+');')
print(sorted(os.listdir('/home/claude/packs')))
