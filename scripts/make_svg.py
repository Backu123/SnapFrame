import os
import base64
from PIL import Image

def convert_to_svg(png_path, svg_path):
    img = Image.open(png_path)
    bbox = img.getbbox()
    if bbox:
        x1 = max(0, bbox[0] - 2)
        y1 = max(0, bbox[1] - 2)
        x2 = min(img.width, bbox[2] + 2)
        y2 = min(img.height, bbox[3] + 2)
        cropped = img.crop((x1, y1, x2, y2))
    else:
        cropped = img
    
    cropped.save(png_path)
    w, h = cropped.size
    
    with open(png_path, 'rb') as f:
        b64 = base64.b64encode(f.read()).decode('utf-8')
        
    svg_content = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">
  <image href="data:image/png;base64,{b64}" width="{w}" height="{h}" />
</svg>'''
    
    with open(svg_path, 'w', encoding='utf-8') as f:
        f.write(svg_content)
    print(f"Generated SVG: {svg_path} ({w}x{h})")

def main():
    char_dir = 'C:/Users/ASUS/Desktop/Mini Projects/SnapFrame/public/stickers/characters'
    os.makedirs(char_dir, exist_ok=True)
    
    convert_to_svg(
        os.path.join(char_dir, 'boy-head.png'),
        os.path.join(char_dir, 'boy-head.svg')
    )
    convert_to_svg(
        os.path.join(char_dir, 'girl-head.png'),
        os.path.join(char_dir, 'girl-head.svg')
    )

if __name__ == '__main__':
    main()
