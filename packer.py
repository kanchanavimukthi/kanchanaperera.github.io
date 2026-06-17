import os
import base64
import re

def pack_js(filepath):
    print(f"Packing {filepath}...")
    with open(filepath, 'r', encoding='utf-8') as f:
        code = f.read()

    # Step 1: Very basic minification (remove single-line comments and extra spaces)
    code = re.sub(r'//.*', '', code)
    code = re.sub(r'\s+', ' ', code)
    
    # Step 2: Base64 encode
    b64_code = base64.b64encode(code.encode('utf-8')).decode('utf-8')
    
    # Step 3: Wrap in an eval/atob string with some anti-analysis junk
    junk = "var _0x9abc = ['log', 'error', 'warn'];"
    packed_code = f"""(function(){{
        {junk}
        var _0x1a2b = "{b64_code}";
        var _0x3c4d = atob(_0x1a2b);
        eval(_0x3c4d);
    }})();"""
    
    # Write back to file
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(packed_code)
    print(f"Packed {filepath} successfully.")

if __name__ == "__main__":
    base_dir = r"k:\project github portfilo\kanchanaperera.github.io\kanchanaperera.github.io"
    files_to_pack = [
        "script.js",
        "currency.js",
        "premium-fx.js",
        "lockdown.js"
    ]
    
    for file in files_to_pack:
        full_path = os.path.join(base_dir, file)
        if os.path.exists(full_path):
            pack_js(full_path)
        else:
            print(f"File not found: {full_path}")
