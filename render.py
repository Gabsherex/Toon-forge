import argparse,base64,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
from runtime import browser,scene
parser=argparse.ArgumentParser()
parser.add_argument('project',type=Path)
parser.add_argument('output',type=Path)
parser.add_argument('--batch',type=int,default=6)
parser.add_argument('--png',type=int,nargs='+')
args=parser.parse_args()
p,source=scene(args.project)
with sync_playwright() as pw:
    b=browser(pw)
    page=b.new_page()
    page.set_content(f'<canvas id="cv" width="{p["width"]}" height="{p["height"]}"></canvas>')
    page.evaluate('()=>{'+source+'}')
    frame_ids=args.png or list(range(p['frames']))
    if args.png:args.output.mkdir(exist_ok=True,parents=True)
    else:
        cmd=['ffmpeg','-v','error','-y','-f','image2pipe','-framerate',str(p['fps']),'-i','-']
        if p.get('audio'):cmd+=['-i',str(args.project.parent/p['audio']),'-af','apad','-shortest','-c:a','aac','-b:a','192k']
        cmd+=['-c:v','libx264','-crf','13','-pix_fmt','yuv420p','-movflags','+faststart',str(args.output)]
        proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
    batch=max(1,args.batch)
    try:
        for i in range(0,len(frame_ids),batch):
            ids=frame_ids[i:i+batch]
            if min(ids)<0 or max(ids)>=p['frames']:raise ValueError('Quadro fora da cena')
            images=page.evaluate('ids=>ids.map(i=>{renderFrame(i);return cv.toDataURL().split(",")[1]})',ids)
            for f,data in zip(ids,images):
                png=base64.b64decode(data)
                if args.png:(args.output/f'{f:04}.png').write_bytes(png)
                else:proc.stdin.write(png)
    finally:
        if not args.png:
            proc.stdin.close()
            if proc.wait():raise RuntimeError('FFmpeg falhou')
