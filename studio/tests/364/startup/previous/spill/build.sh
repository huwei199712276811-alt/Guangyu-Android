set -eu
d=tests/362/spill
python tests/358/markers/make.py
mkdir -p build/spill362
cp build/markers358/{Probe.java,AndroidManifest.xml} build/spill362/
# Isolated fixture forces the same ring to spill after two blocks.
sed -e 's/pcm=new PcmSpool362(path.getParentFile(),MEMORY_BLOCKS/pcm=new PcmSpool362(path.getParentFile(),2/' -e 's/while(!stop)Thread.sleep(5);/return;/' -e 's/source.start();/source.start();try{source.join(30000);}catch(InterruptedException e){throw new IllegalStateException(e);}/' build/markers358/MovieFile352.java >build/spill362/MovieFile352.java
sed -e 's@tests/353/mux@build/spill362@g;s@build/mux353@build/spill362@g;s@java/MovieFile352.java@build/spill362/MovieFile352.java@g' tests/353/mux/build.sh |bash
sed -e 's|d=tests/362/markers|d=tests/362/spill|;s|build/markers358|build/spill362|;s|python "$d/measure.py"|python tests/362/spill/measure.py|' tests/362/markers/run.sh >$d/run.sh
cp tests/362/markers/measure.py $d/measure.py
echo "assert '\"pcmSpilledBlocks\":18,' in p.with_name('events.log').read_text()" >>$d/measure.py
echo "print('PASS 18 of 20 PCM blocks spilled, decoded marks preserved')" >>$d/measure.py
