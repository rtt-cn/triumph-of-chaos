"""Decode local VASSAL !VCSK savedGame entries for read-only analysis.

The archive remains untouched. !VCSK contains a hex key byte followed by
hex-encoded command bytes XORed with that key.
"""
import csv
import hashlib
import re
import zipfile
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'TofC_v2.1_r2'
OUT = ROOT / 'data/vassal-saves'
OUT.mkdir(exist_ok=True)
inventory = list(csv.DictReader((ROOT / 'data/vassal_saved_games.csv').open(encoding='utf-8-sig', newline='')))
summary = []
stack_summary = []
global_properties = []
for item in inventory:
    source = SOURCE / item['file']
    with zipfile.ZipFile(source) as archive:
        encoded = archive.read('savedGame')
    if not encoded.startswith(b'!VCSK'):
        raise ValueError(f'{source}: unsupported savedGame encoding')
    payload = bytes.fromhex(encoded[5:].decode('ascii'))
    key = payload[0]
    decoded = bytes(byte ^ key for byte in payload[1:])
    if not decoded.startswith(b'begin_save\x1b'):
        raise ValueError(f'{source}: decoded stream has no begin_save')
    text = decoded.decode('utf-8', errors='replace')
    commands = text.split('\x1b')
    heads = Counter(part.split('\t', 1)[0].split(' ', 1)[0] for part in commands if part)
    stacks = Counter()
    for command in commands:
        match = re.match(r'^\+/[^/]+/stack/([^;]+);(-?\d+);(-?\d+);', command)
        if match:
            stacks[match.group(1)] += 1
        if command.startswith('GlobalProperty\t'):
            fields = command.split('\t', 1)[1].split(';')
            if len(fields) >= 3:
                global_properties.append({'source': item['file'], 'property': fields[1], 'value': fields[2]})
    for board,count in sorted(stacks.items()):
        stack_summary.append({'source': item['file'], 'board': board, 'stacks': count})
    output = OUT / (item['file'].replace('.vsav', '') + '.txt')
    output.write_text(text, encoding='utf-8')
    summary.append({
        'source': f'TofC_v2.1_r2/{item["file"]}',
        'decoded': f'data/vassal-saves/{output.name}',
        'source_sha256': hashlib.sha256(source.read_bytes()).hexdigest(),
        'key_hex': f'{key:02x}',
        'decoded_bytes': len(decoded),
        'command_segments': len(commands),
        'replacement_chars': text.count('\ufffd'),
        'begin_save': heads['begin_save'],
        'end_save': heads['end_save'],
        'stack_records': sum(stacks.values()),
    })

with (OUT / 'inventory.csv').open('w', encoding='utf-8-sig', newline='') as stream:
    writer = csv.DictWriter(stream, fieldnames=list(summary[0]))
    writer.writeheader()
    writer.writerows(summary)
for filename,rows in [('stack_summary.csv',stack_summary),
                      ('global_properties.csv',global_properties)]:
    with (OUT / filename).open('w', encoding='utf-8-sig', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
print(f'Decoded {len(summary)} saves; total {sum(row["decoded_bytes"] for row in summary)} bytes')
