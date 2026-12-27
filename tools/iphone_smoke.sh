#!/bin/bash
# On a virtual iPhone: opens the app, then a copy that plays by itself, saves to Photos, and is closed and opened again. Pictures go to shots/
set -euo pipefail; mkdir -p shots; APP=ios/App/build/Build/Products/Release-iphonesimulator/App.app; ID=com.ryaananthony.colorbynumber
D=$(xcrun simctl list devices available -j | python3 -c "import json,sys; d=json.load(sys.stdin)['devices']; print([x['udid'] for k in sorted(d) if 'iOS' in k for x in d[k] if x['name'].startswith('iPhone')][-1])")
pip3 install --quiet --break-system-packages pillow 2>/dev/null || pip3 install --quiet pillow
cat > /tmp/look.py <<'P' # is this color on enough of the screen? 0 yes, 1 not yet, 2 the red of a failed check
import sys,io,base64
from PIL import Image
f,want=sys.argv[1:3];im=Image.open(f).convert('RGB');s=im.resize((120,260));px=[s.getpixel((x,y)) for x in range(120) for y in range(260)]
part=lambda t:sum(t(*p) for p in px)/len(px)
yes=part((lambda r,g,b:r>225 and 180<g<235 and b<110) if want=='home' else (lambda r,g,b:r<60 and 130<g<190 and b<60))>(.06 if want=='home' else .15)
no=part(lambda r,g,b:170<r<215 and g<40 and b<40)>.15
if yes or no or len(sys.argv)>3:
    im.thumbnail((300,660));b=io.BytesIO();im.save(b,'JPEG',quality=60);print('PICTURE',f.split('/')[-1],base64.b64encode(b.getvalue()).decode())
sys.exit(2 if no else 0 if yes else 1)
P
xcrun simctl boot "$D"; xcrun simctl bootstatus "$D" -b >/dev/null; xcrun simctl install "$D" "$APP"
run() { # name, what to wait for
  local PID= ok= c; for i in 1 2 3 4 5 6; do PID=$(xcrun simctl launch "$D" $ID | awk '{print $2}') && [ -n "$PID" ] && break; echo "slow simulator, trying again"; sleep 30; done
  for i in $(seq 1 30); do sleep 8; xcrun simctl io "$D" screenshot "shots/$1.png" 2>/dev/null; c=0; python3 /tmp/look.py "shots/$1.png" "$2" || c=$?; [ $c = 1 ] || break; done
  if [ $c != 0 ]; then python3 /tmp/look.py "shots/$1.png" "$2" show || true; xcrun simctl spawn "$D" log show --last 6m --style compact --predicate 'process == "App"' | grep -v -i "network\|boringssl" | tail -60; echo "FAIL: $1"; exit 1; fi
  kill -0 "$PID" || { echo "FAIL: the app closed by itself"; exit 1; }
}
run 1-home home; sleep 45; xcrun simctl io "$D" screenshot shots/1-home-settled.png 2>/dev/null; python3 /tmp/look.py shots/1-home-settled.png home show || true; xcrun simctl terminate "$D" $ID; sleep 2
cp tools/iphone_check.js "$APP/public/"; sed -i '' 's#</body>#<script src="iphone_check.js"></script></body>#' "$APP/public/index.html"
xcrun simctl install "$D" "$APP"; xcrun simctl privacy "$D" grant photos-add $ID
M="$HOME/Library/Developer/CoreSimulator/Devices/$D/data/Media/DCIM"; count() { find "$M" -iname '*.png' 2>/dev/null | wc -l; }; B=$(count)
run 2-colored-and-saved check; A=$(count); echo "pictures in Photos: $B before, $A after"; [ "$A" -gt "$B" ] || { echo "FAIL: nothing new in Photos"; exit 1; }
sleep 3; xcrun simctl terminate "$D" $ID; sleep 3; run 3-reopened check
echo PASS
