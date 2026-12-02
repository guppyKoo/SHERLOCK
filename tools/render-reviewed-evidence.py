"""Pillow로 검토 대상 여섯 장을 다시 조판한다. 프로젝트 루트에서 실행할 수 있다."""
import json
import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
SANS = os.environ.get('SHERLOCK_SANS_FONT', '/System/Library/Fonts/AppleSDGothicNeo.ttc')
SERIF = os.environ.get('SHERLOCK_SERIF_FONT', '/System/Library/Fonts/Supplemental/AppleMyungjo.ttf')
INK, GREEN, RULE = '#252c29', '#425f58', '#a4aca2'
RIGHT = {'E17': '한서윤', 'E20': '김나연', 'E22': '한서윤'}

def font(size, serif=False):
    return ImageFont.truetype(SERIF if serif else SANS, size)

def wrap(text, face, width):
    lines, line = [], ''
    for word in text.split():
        candidate = (line + ' ' + word).strip()
        if line and face.getlength(candidate) > width:
            lines.append(line)
            line = word
        else:
            line = candidate
    return lines + [line]

def chat(draw, row, y):
    for turn in row['messages']:
        if turn['type'] != 'message':
            draw.text((540, y), turn['text'], anchor='ma', font=font(25), fill=GREEN)
            y += 64
            continue
        right = turn['from'] == RIGHT[row['id']]
        draw.text((1020 if right else 60, y), turn['from'], anchor='ra' if right else 'la', font=font(23), fill=GREEN)
        y += 34
        face = font(32)
        lines = wrap(turn['text'], face, 735)
        w = int(max(face.getlength(line) for line in lines)) + 48
        x = 1020-w if right else 60
        draw.rounded_rectangle((x,y,x+w,y+len(lines)*46+20), radius=13, fill='#cfdfd6' if right else '#fafbf8')
        for line in lines:
            draw.text((x+24, y+8), line, font=face, fill=INK)
            y += 46
        y += 44
    return y

def chart(draw, y):
    draw.text((60,y),'명단 대조  /  관련 구성원 발췌',font=font(27),fill=GREEN)
    for col,(year,names) in enumerate([('2023년',['이도현','정유진','서지혜']), ('현재',['이도현','정유진',None])]):
        x=60+col*493
        draw.text((x,y+74),year,font=font(30,True),fill=INK)
        draw.rectangle((x,y+135,x+455,y+218),fill=GREEN)
        draw.text((x+28,y+155),'서비스기획팀',font=font(31),fill='white')
        draw.line((x+35,y+218,x+35,y+457),fill=RULE,width=3)
        for n,name in enumerate(names):
            top=y+248+n*87
            draw.line((x+35,top+35,x+70,top+35),fill=RULE,width=3)
            draw.rectangle((x+70,top,x+455,top+70),fill='#e7ebe2' if name else '#f6f3eb',outline=RULE,width=2)
            draw.text((x+94,top+15),name or '등재 없음',font=font(29),fill=INK)
    draw.text((60,y+551),'현재 조직도에서 사라진 이름: 서지혜.',font=font(31),fill=INK)
    return y+622

def render(row):
    key=row['id']
    is_chat=key in RIGHT
    group='대화 기록' if is_chat else ('면담 · 진술' if key=='E11' else '인사 · 업무 기록')
    page=Image.new('RGB',(1080,4000),'#e8efeb' if is_chat else '#f6f3eb')
    draw=ImageDraw.Draw(page)
    draw.rectangle((0,0,1080,84),fill=GREEN)
    draw.text((60,22),group,font=font(29),fill='white')
    draw.text((1020,22),key,anchor='ra',font=font(31),fill='white')
    draw.text((60,130),row['title'],font=font(50,True),fill=INK)
    draw.line((60,215,1020,215),fill=GREEN,width=2)
    y=251
    if is_chat:
        y=chat(draw,row,y)
    elif key=='E25':
        y=chart(draw,y)
    else:
        face=font(32,key=='E11')
        for para in row['body'].split('\n\n'):
            if key == 'E37' and para == '방문객: {이름}':
                # The game draws playerName as a text node over the empty field.
                para = '방문객:'
                draw.line((180,y+46,910,y+46),fill=RULE,width=1)
            for line in wrap(para,face,952):
                draw.text((62,y),line,font=face,fill=INK)
                y+=49
            y+=15
    y+=15
    draw.line((60,y,1020,y),fill=RULE)
    draw.text((60,y+18),'세림테크 사건 기록',font=font(22),fill=GREEN)
    page.crop((0,0,1080,y+80)).save(ROOT/'Assets/evidence'/f'{key}.webp',quality=91,method=5)

if __name__=='__main__':
    for doc in json.loads((ROOT/'src/evidence.json').read_text()):
        if doc['id'] in {*RIGHT,'E11','E25','E37'}:
            render(doc)
