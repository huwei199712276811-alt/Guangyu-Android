set -eu
d=tests/360
for mode in short slow;do
 p=$d/$mode
 mkdir -p "$p"
 sed "s@tests/358/sound@$p@g;s/sound358/${mode}360/g" tests/358/build-sound.sh >"$p/build.sh"
 if [ "$mode" = short ];then sed -i 's|sed .s/spec=|sed \x27s/250000000/33333333/g;s/spec=|' "$p/build.sh";fi
 bash "$p/build.sh" >"$p/build.log" 2>&1
done
touch build/ready360
