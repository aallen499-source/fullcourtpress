import sys, json, qrcode
from qrcode.util import QRData, MODE_8BIT_BYTE
out = {}
texts = json.loads(sys.argv[1])
for t in texts:
    for v in range(1, 7):
        for mask in range(8):
            q = qrcode.QRCode(version=v, error_correction=qrcode.constants.ERROR_CORRECT_M, mask_pattern=mask, border=0)
            q.add_data(QRData(t.encode(), mode=MODE_8BIT_BYTE))
            try:
                q.make(fit=False)
            except Exception:
                continue
            out[f"{t}|{v}|{mask}"] = ["".join("1" if c else "0" for c in row) for row in q.modules]
print(json.dumps(out))
