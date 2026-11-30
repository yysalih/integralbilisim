# Inter (kendi sunucumuzdan)

Lisans: SIL Open Font License 1.1 (`LICENSE-Inter.txt`). Kaynak: `@fontsource-variable/inter` 5.x.

- `inter-latin.woff2` — paketteki `inter-latin-wght-normal.woff2`, değiştirilmeden (Latin-1 + `ı`).
- `inter-turkce.woff2` — paketteki latin-ext dosyasından yalnızca Türkçenin ek harfleri
  (Ğ ğ İ Ş ş) ve ₺. 83 KB yerine 3 KB; değişken `wght` ekseni korunur.

Yeniden üretmek için (fonttools + brotli gerekir: `pip3 install --user fonttools brotli`):

```bash
npm i --no-save @fontsource-variable/inter
python3 -m fontTools.subset node_modules/@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2 \
  --unicodes="U+011E,U+011F,U+0130,U+015E,U+015F,U+20BA" --flavor=woff2 --layout-features='*' \
  --output-file=src/assets/fonts/inter-turkce.woff2
```

Yeni bir harf gerekirse (ör. başka dilde içerik) `--unicodes` listesine ve `styles.css`'teki
`unicode-range`'e birlikte eklenmeli.
