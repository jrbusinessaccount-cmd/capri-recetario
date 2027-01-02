# Imágenes de comida del libro y biblioteca general

Covers: img/cine-*.webp, img/cine-*.avif, img/b-*.webp, img/b-*.avif

## What it is
130 food film stills of the recipes in this book (`cine-<recipe id>.webp`, 1280x720) and a general library of foods for recipes that do not exist yet (`b-<key>-a.webp` dark warm cinema light; `b-<key>-b.webp` cream wall and linen in daylight; 960 px wide). An `.avif` with the same name is the moving version: 4 seconds, 896x504, steam, bubbles, flame or dripping sauce, first and last frame equal. Each picture is one food, centred, no text, no logo, no people. What each one shows, in full words, is its prompt in the files below. The actual files are in `img/`.

## Inputs and versions
- Last five clips (red-beans, chicken-curry, beef-sancocho, steak-onions, oatmeal): the motion prompt of beef-pho, soft steam.
- Prompts, word for word: `recetas-prompts.json`, `recetas-prompts-2.json` (4 remade), `biblioteca-prompts.json`, `-2.json`, `-3.json`, `-4.json`, `-5.json`. Motion prompts: `recetas-movimiento.json`, `movimiento-2.json`.
- `biblioteca-reusadas.json`: 45 library foods that are copies of a `cine-` picture (key, Spanish, English, source recipe id).
- `../../biblioteca.json`: the catalogue. k key, t type (d dish, i ingredient, t technique, c category), es/en name, s synonyms, i ingredients, n phrases that mean another food, v number of pictures, c kind of food.
- Models, 2 Jan 2027, Justin's Higgsfield plan (commercial use allowed, not for training models): GPT Image 2.6, Nano Banana 3, Magi 2. Pillow and ffmpeg with SVT-AV1 1.7.0.
- `huellas.txt`: sha256 of every file.

## Steps
1. Make each picture from its prompt (ids ending in `--a` warm light, `--b` daylight).
2. `convertir.py` turns the PNG files into webp. For the moving version give the same picture as start and end image, then `bash mover.sh clip.mp4 <name>`.
3. Look at every picture next to its recipe. Reject: raw-looking meat, wrong cut, missing ingredient, strange drops, loops that jump.
4. Add the food to `biblioteca.json`; if it moves, add its key to `BIB_MOV` in `index.html`.
5. `python3 tools/empacar.py`

## Settings
- Recipes: GPT Image 2.6, quality high, 2k, 16:9. Library a: same model, high, 1k, 16:9. Library b: Nano Banana 3, 1k, 16:9. No seed is offered by these models, so a new run gives a similar picture, not the same one: the saved files are the originals.
- Motion: Magi 2, 1080p, 4 s, no sound. Say "thin stream of sauce", never "ribbon" (it draws a cloth ribbon).
- webp quality 80 to 82, method 6. avif: 20 frames a second, 896x504, crf 40, preset 5, endless loop.

## Check
`cd img && sha256sum -c ../docs/imagenes/huellas.txt` must say OK for every file. `node --test tests/*.mjs` (names typed in Spanish and English, cooking steps, no picture missing or left over) and `python3 tools/revisar.py`. Tested 2 Jan 2027.

Order of the picture a recipe shows: own photo, picture chosen by hand (`bib`), automatic suggestion, drawing. The `b-` library holds none of Justin's recipes and may go into CookStation; the `cine-` pictures belong to this book.
