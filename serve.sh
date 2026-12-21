#!/bin/sh
# Sert Diapason sur http://localhost:8080 (l’application s’ouvre aussi en double-cliquant sur index.html).
cd "$(dirname "$0")" && python3 -m http.server 8080
