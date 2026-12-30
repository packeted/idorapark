# sh crop1.sh x y half out sheet : cut a piece out of a sheet and enlarge it (for zoom.mjs)
x0=$(($1-$3)); y0=$(($2-$3)); [ $x0 -lt 1 ] && x0=1; [ $y0 -lt 1 ] && y0=1
sips -c $(($3*2)) $(($3*2)) --cropOffset $y0 $x0 "../ref/sheets/$5.jpg" --out "$4" >/dev/null 2>&1; sips -Z 560 "$4" --out "$4" >/dev/null 2>&1
