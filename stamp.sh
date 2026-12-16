#!/bin/bash
# bump cache-busting ?v= on every asset reference
cd "$(dirname "$0")"; V=$(date +%Y%m%d%H%M)
sed -i -E "s/\?v=(__V__|[0-9]+)/?v=$V/g" *.html
echo "v=$V"
