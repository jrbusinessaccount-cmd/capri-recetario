'use strict';

const Biblio = (function () {
  const STOP = new Set((
    'a al algo ante bajo con contra de del desde durante el ella ellas ellos en ' +
    'entre esta este estas estos hacia hasta la las lo los mas mi mis muy o ' +
    'para por que se su sus un una unas unos y e u ' +
    'an and as at by for from in into of on or the to with your our my ' +
    'receta recetas recipe recipes casa casera casero caseras caseros homemade ' +
    'house especial especiales special nueva nuevo nuevas nuevos new ' +
    'prueba test facil faciles easy deliciosa delicioso deliciosas deliciosos ' +
    'delicious rica rico ricas ricos tradicional tradicionales traditional ' +
    'estilo style version original autentica autentico authentic ' +
    'tecnica tecnicas technique techniques base bases respaldo backup ' +
    'clasico clasica clasicos clasicas classic ligero ligera ligeros ligeras ' +
    'preparacion preparar preparation how make hacer como ' +
    'kg gr g mg ml cl lb lbs oz tbsp tsp taza tazas cup cups cucharada ' +
    'cucharadas cucharadita cucharaditas unidad unidades gramos gram grams'
  ).split(/\s+/));

  const SINGULAR_INVARIANT = new Set((
    'res tres dos seis diez arroz maiz nuez pez vez voz raiz sal pan te ' +
    'gas mes bus pais anis oasis crisis dosis lunes martes miercoles jueves ' +
    'viernes ingles frances japones portugues holandes gris ' +
    'couscous hummus cuscus asparagus molasses grass glass bass swiss ' +
    'dress cross process chess press watercress citrus octopus ' +
    'fish shellfish seafood sheep species series news ' +
    'mas menos sin plus sous'
  ).split(/\s+/));

  const IRREGULAR = new Map([
    ['children', 'child'],
    ['men', 'man'],
    ['women', 'woman'],
    ['feet', 'foot'],
    ['teeth', 'tooth'],
    ['leaves', 'leaf'],
    ['loaves', 'loaf'],
    ['knives', 'knife'],
    ['halves', 'half'],
    ['wives', 'wife'],
    ['potatoes', 'potato'],
    ['tomatoes', 'tomato'],
    ['heroes', 'hero'],
    ['fries', 'fry'],
    ['pies', 'pie'],
    ['ties', 'tie'],
    ['cookies', 'cookie'],
    ['brownies', 'brownie'],
    ['smoothies', 'smoothie'],
    ['calories', 'calorie'],
    ['chiles', 'chile'],
    ['chilis', 'chili'],
    ['peces', 'pez'],
    ['nueces', 'nuez'],
    ['raices', 'raiz'],
    ['arroces', 'arroz'],
    ['luces', 'luz'],
    ['veces', 'vez'],
    ['maices', 'maiz'],
    ['dulces', 'dulce'],
    ['sauces', 'sauce'],
    ['juices', 'juice'],
    ['spices', 'spice'],
    ['slices', 'slice'],
    ['pieces', 'piece'],
    ['sandwiches', 'sandwich'],
    ['leches', 'leche'],
    ['panes', 'pan'],
    ['tamales', 'tamal'],
    ['noodles', 'noodle'],
    ['marinades', 'marinade'],
    ['brines', 'brine'],
    ['dressings', 'dressing'],
    ['waffles', 'waffle'],
    ['pancakes', 'pancake'],
    ['panqueques', 'panqueque'],
    ['alfajores', 'alfajor'],
    ['frijoles', 'frijol'],
    ['camarones', 'camaron'],
    ['limones', 'limon'],
    ['vegetables', 'vegetable'],
    ['vegetales', 'vegetal'],
    ['meatballs', 'meatball'],
  ]);

  function normalize(value) {
    if (value == null) return '';

    return String(value)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/æ/g, 'ae')
      .replace(/œ/g, 'oe')
      .replace(/ß/g, 'ss')
      .replace(/['’]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  function split(value) {
    const text = normalize(value);
    return text ? text.split(' ') : [];
  }

  function array(value) {
    if (Array.isArray(value)) return value;
    return value == null ? [] : [value];
  }

  function singularize(word) {
    if (word.length <= 3 || SINGULAR_INVARIANT.has(word)) return word;

    const irregular = IRREGULAR.get(word);
    if (irregular) return irregular;

    if (/(?:ss|us|is|ous)$/.test(word)) return word;

    if (/[^aeiou]ies$/.test(word) && word.length > 4) {
      return word.slice(0, -3) + 'y';
    }

    if (/(?:ches|shes|sses|xes|zzes)$/.test(word)) {
      return word.slice(0, -2);
    }

    if (/(?:ones|anes|enes|ines|unes|ores|ares|eres|ales|eles|iles|oles|ules|ades|udes)$/.test(word)) {
      if (/(?:apples|waffles|pickles|vegetables|dates|olives|times|limes|wines|bones|cones|stones|scones|prunes|noodles)$/.test(word)) {
        return word.slice(0, -1);
      }

      return word.slice(0, -2);
    }

    if (word.endsWith('s')) return word.slice(0, -1);

    return word;
  }

  function words(value) {
    const result = [];

    for (const raw of split(value)) {
      if (STOP.has(raw) || /^\d+$/.test(raw)) continue;

      const word = singularize(raw);

      if (word && !STOP.has(word)) result.push(word);
    }

    return result;
  }

  function uniqueWords(values) {
    const result = new Set();

    for (const value of array(values)) {
      for (const word of words(value)) result.add(word);
    }

    return Array.from(result);
  }

  function phraseKey(value) {
    return split(value)
      .filter(function (word) {
        return !/^\d+$/.test(word);
      })
      .map(singularize)
      .join(' ');
  }

  function family(word) {
    return word
      .replace(/^fett?u(?:cc?i|chi|cchi)n[ie]$/, 'fetusini')
      .replace(/gn/g, 'n')
      .replace(/ll/g, 'y')
      .replace(/ph/g, 'f')
      .replace(/qu(?=[ei])/g, 'k')
      .replace(/qu/g, 'k')
      .replace(/c(?=[ei])/g, 's')
      .replace(/[ckq]/g, 'k')
      .replace(/z/g, 's')
      .replace(/([a-z])\1+/g, '$1');
  }

  function negativePhrases(values) {
    const result = [];
    const seen = new Set();

    for (const value of array(values)) {
      const tokens = Array.from(new Set(split(value).map(singularize)));
      if (!tokens.length) continue;

      const signature = tokens.slice().sort().join(' ');

      if (seen.has(signature)) continue;

      seen.add(signature);
      result.push(tokens);
    }

    return result;
  }

  function pushIndex(index, key, value) {
    let bucket = index.get(key);

    if (!bucket) {
      bucket = [];
      index.set(key, bucket);
    }

    bucket.push(value);
  }

  function addCount(map, key) {
    map.set(key, (map.get(key) || 0) + 1);
  }

  function sum(items, fn) {
    let total = 0;

    for (const item of items) total += fn(item);

    return total;
  }

  // Banded Levenshtein with reusable rows.
  function makeDistance() {
    let previous = new Int32Array(64);
    let current = new Int32Array(64);

    return function within(a, b, limit) {
      if (a === b) return true;
      if (Math.abs(a.length - b.length) > limit) return false;

      let start = 0;
      let endA = a.length;
      let endB = b.length;

      while (
        start < endA &&
        start < endB &&
        a.charCodeAt(start) === b.charCodeAt(start)
      ) {
        start++;
      }

      while (
        endA > start &&
        endB > start &&
        a.charCodeAt(endA - 1) === b.charCodeAt(endB - 1)
      ) {
        endA--;
        endB--;
      }

      const n = endA - start;
      const m = endB - start;

      if (!n || !m) return Math.max(n, m) <= limit;

      if (previous.length <= m) {
        previous = new Int32Array(m + 16);
        current = new Int32Array(m + 16);
      }

      const infinity = limit + 1;

      for (let j = 0; j <= Math.min(m, limit + 1); j++) {
        previous[j] = j;
      }

      for (let i = 1; i <= n; i++) {
        const low = Math.max(1, i - limit);
        const high = Math.min(m, i + limit);

        current[0] = i;

        if (low > 1) current[low - 1] = infinity;

        let minimum = infinity;
        const code = a.charCodeAt(start + i - 1);

        for (let j = low; j <= high; j++) {
          const cost = code === b.charCodeAt(start + j - 1) ? 0 : 1;

          const value = Math.min(
            previous[j] + 1,
            current[j - 1] + 1,
            previous[j - 1] + cost
          );

          current[j] = value;

          if (value < minimum) minimum = value;
        }

        if (high < m) current[high + 1] = infinity;
        if (minimum > limit) return false;

        const temp = previous;

        previous = current;
        current = temp;
      }

      return previous[m] <= limit;
    };
  }

  const PROTEIN_GROUPS = {
    beef: (
      'res beef ternera vacuno vacuna vaca bife bistec steak ribeye ' +
      'brisket churrasco sirloin veal'
    ),
    pork: (
      'cerdo pork chancho puerco marrano pernil tocineta bacon jamon ham ' +
      'lechon tocino pancetta prosciutto cochinita carnitas'
    ),
    chicken: (
      'pollo chicken pechuga muslo alita ala wing pavo turkey poultry ' +
      'gallina pato duck pollito'
    ),
    fish: (
      'pescado fish salmon atun tuna tilapia trucha trout cod bacalao ' +
      'merluza hake sardina sardine anchoa anchovy dorado halibut snapper'
    ),
    shrimp: (
      'camaron shrimp langostino gamba prawn langosta lobster cangrejo ' +
      'crab ostra oyster mejillon mussel calamar squid pulpo octopus ' +
      'marisco seafood shellfish scallop vieira'
    ),
    veg: (
      'veg vegan vegano vegana vegetariano vegetariana vegetarian ' +
      'veggie vegetal tofu plantbased meatless'
    ),
  };

  const PROTEIN_WORDS = new Map();

  for (const group of Object.keys(PROTEIN_GROUPS)) {
    for (const word of words(PROTEIN_GROUPS[group])) {
      PROTEIN_WORDS.set(word, group);
    }
  }

  function proteins(tokens, raw) {
    const result = new Set();
    let genericMeat = false;

    if (/\b(?:sin carne|sin productos animales|plant based|meat free|no meat)\b/.test(raw)) {
      return new Set(['veg']);
    }

    for (const word of tokens) {
      const group = PROTEIN_WORDS.get(word);

      if (group) result.add(group);

      if (word === 'carne' || word === 'meat') {
        genericMeat = true;
      }
    }

    if (result.has('veg')) return new Set(['veg']);

    if (!result.size && genericMeat) result.add('beef');

    return result;
  }

  function incompatible(query, entry) {
    if (!query.size || !entry.size) return false;

    for (const group of query) {
      if (entry.has(group)) return false;
    }

    return true;
  }

  const CATEGORY_GROUPS = {
    'cat-sandwich': (
      'sandwich sanduche sub hoagie wrap panini burger hamburguesa ' +
      'cheeseburger taco burrito quesadilla arepa empanada tamal'
    ),
    'cat-salad': 'ensalada salad',
    'cat-sauce': (
      'salsa sauce dressing aderezo dip condiment mayonesa mostaza ' +
      'vinagreta pesto gravy sazon seasoning rub marinada marinade ' +
      'salmuera brine mermelada jam'
    ),
    'cat-pizza': 'pizza',
    'cat-drink': (
      'bebida drink bebidas drinks beverage cocktail coctel jugo juice ' +
      'smoothie batido shake milkshake limonada lemonade cafe coffee ' +
      'espresso latte tea te zumo licuado refresco'
    ),
    'cat-dessert': (
      'postre dessert dulce sweet cake pastel torta tarta pie galleta ' +
      'cookie helado mousse brownie flan cheesecake chocolate crepe'
    ),
    'cat-bakery': (
      'pan bread bakery panaderia brunch desayuno breakfast waffle ' +
      'pancake baguette muffin croissant bagel masa dough focaccia'
    ),
    'cat-soup': (
      'sopa soup caldo broth chowder bisque ramen pho crema consome ' +
      'stew guiso'
    ),
    'cat-pasta': (
      'pasta spaghetti espagueti fettuccine penne lasagna lasana ' +
      'ravioli gnocchi macaroni noodle fideo tallarin'
    ),
    'cat-rice': 'arroz rice risotto paella pilaf',
    'cat-meat': 'carne meat beef res cerdo pork bistec steak',
    'cat-poultry': 'pollo chicken pavo poultry turkey',
    'cat-fish': 'pescado fish marisco seafood salmon shrimp camaron',
    'cat-vegetarian': (
      'vegetariano vegetariana vegano vegana vegetarian vegan veg veggie ' +
      'verdura vegetable tofu huevo egg coliflor cauliflower'
    ),
    'cat-side': (
      'acompanamiento guarnicion side sides appetizer entrada snack ' +
      'papa pure fries bean frijol lenteja legumbre'
    ),
  };

  const PROTEIN_CATEGORY = {
    beef: 'cat-meat',
    pork: 'cat-meat',
    chicken: 'cat-poultry',
    fish: 'cat-fish',
    shrimp: 'cat-fish',
    veg: 'cat-vegetarian',
  };

  const KIND_CATEGORY = {
    meat: 'cat-meat',
    poultry: 'cat-poultry',
    fish: 'cat-fish',
    egg: 'cat-vegetarian',
    vegetarian: 'cat-vegetarian',
    soup: 'cat-soup',
    salad: 'cat-salad',
    sandwich: 'cat-sandwich',
    taco: 'cat-sandwich',
    pasta: 'cat-pasta',
    rice: 'cat-rice',
    pizza: 'cat-pizza',
    bakery: 'cat-bakery',
    dough: 'cat-bakery',
    dessert: 'cat-dessert',
    drink: 'cat-drink',
    sauce: 'cat-sauce',
    seasoning: 'cat-sauce',
    side: 'cat-side',
    bean: 'cat-side',
    snack: 'cat-side',
  };

  const KIND_GROUPS = {
    sauce: (
      'salsa aderezo mayonesa mostaza vinagreta pesto sauce dressing ' +
      'gravy dip mayonnaise mustard vinaigrette mermelada jam'
    ),
    seasoning: (
      'sazon rub marinada salmuera seasoning brine marinade'
    ),
    salad: 'ensalada salad',
    soup: 'sopa caldo consome soup chowder broth bisque ramen pho',
    pizza: 'pizza',
    sandwich: (
      'sandwich sanduche sub hoagie hamburguesa hamburgesa burger ' +
      'cheeseburger cheesburger panini wrap perro'
    ),
    taco: 'taco burrito quesadilla arepa empanada tamal',
    pasta: (
      'pasta espagueti espaguetti spaghetti spagetti fettuccine ' +
      'fettucine fettuccini fetuchini lasana lasagna ravioli ' +
      'penne gnocchi noqui macaroni macarron tallarin linguine ' +
      'tagliatelle tortellini farfalle rigatoni fusilli cannelloni ' +
      'canelon vermicelli'
    ),
    rice: 'arroz rice risotto paella pilaf',
    dough: 'masa dough',
    bakery: (
      'pan focaccia baguette bread muffin croissant bagel bakery ' +
      'panaderia'
    ),
    dessert: (
      'torta pastel galleta helado postre cake cookie brownie dessert ' +
      'cheesecake mousse flan tiramisu crepe'
    ),
    drink: (
      'jugo batido limonada smoothie cafe te cocktail juice lemonade ' +
      'coffee tea coctel bebida beverage drink zumo licuado refresco ' +
      'latte espresso cappuccino capuchino milkshake shake'
    ),
    side: 'papa pure fries puree guarnicion acompanamiento',
    bean: 'frijol bean lenteja legumbre',
    snack: 'snack appetizer entrada',
  };

  const KIND_WORDS = new Map();

  for (const kind of Object.keys(KIND_GROUPS)) {
    for (const word of split(KIND_GROUPS[kind])) {
      KIND_WORDS.set(singularize(word), kind);
    }
  }

  const VEGETABLES = new Set(words(
    'verdura vegetal vegetable tomate tomato calabaza calabacin ' +
    'zapallo auyama pumpkin squash zucchini zanahoria carrot ' +
    'cebolla onion ajo garlic puerro leek apio celery espinaca spinach ' +
    'brocoli broccoli coliflor cauliflower papa potato batata camote ' +
    'maiz corn choclo esparrago asparagus champinon mushroom hongo ' +
    'seta guisante arveja pea lenteja lentil frijol bean remolacha ' +
    'beet pepino cucumber pimenton pimiento pepper alcachofa artichoke ' +
    'berro watercress yuca malanga ahuyama boniato berenjena eggplant ' +
    'repollo cabbage quinoa garbanzo chickpea soya soy tofu'
  ));

  const FOOD_WORDS = new Set(words(
    'limon lemon lime naranja orange mandarina mango fresa strawberry ' +
    'frambuesa raspberry arandano blueberry mora blackberry banana ' +
    'banano platano plantain manzana apple pera pear pina pineapple ' +
    'coco coconut maracuya passionfruit durazno peach cereza cherry ' +
    'sandia watermelon melon uva grape fruta fruit aguacate avocado ' +
    'queso cheese mozzarella parmesano parmesan leche milk cream crema ' +
    'mantequilla butter yogur yogurt nata huevo egg harina flour ' +
    'avena oat oatmeal chocolate cacao cocoa vainilla vanilla nutella ' +
    'azucar sugar miel honey canela cinnamon cafe coffee almendra almond ' +
    'mani peanut nuez walnut pistacho pistachio arroz rice pan bread ' +
    'pasta fideo noodle carne meat chorizo salchicha sausage costilla rib ' +
    'albondiga meatball pepperoni peperoni hogao birria tocino bacon ' +
    'aceite oil vinagre vinegar caldo broth atún tuna mariscos seafood'
  ));

  const GENERIC_WORDS = new Set(words(
    'salsa sauce aderezo dressing sazon seasoning marinada marinade ' +
    'rub dip pan bread masa dough huevo egg carne meat pollo chicken ' +
    'pescado fish cerdo pork res beef pavo turkey queso cheese ' +
    'ensalada salad sopa soup caldo broth crema pizza sandwich sub ' +
    'hamburguesa burger taco arroz rice pasta papa potato postre ' +
    'dessert pastel torta cake galleta cookie jugo juice batido ' +
    'smoothie cafe coffee te tea bebida drink'
  ));

  // These translations express the same food, not merely the same category.
  const EQUIVALENT_WORDS = new Map();

  for (const group of [
    'salsa sauce',
    'aderezo dressing',
    'sazon seasoning',
    'marinada marinade',
    'salmuera brine',
    'ensalada salad',
    'sopa soup',
    'caldo broth',
    'sandwich sanduche',
    'hamburguesa burger',
    'pollo chicken',
    'alita wing',
    'pavo turkey',
    'carne meat',
    'res beef',
    'cerdo pork',
    'pescado fish',
    'atun tuna',
    'trucha trout',
    'camaron shrimp',
    'langosta lobster',
    'marisco seafood',
    'huevo egg',
    'queso cheese',
    'leche milk',
    'mantequilla butter',
    'arroz rice',
    'papa potato',
    'pan bread',
    'masa dough',
    'fideo noodle',
    'frijol bean',
    'tomate tomato',
    'cebolla onion',
    'ajo garlic',
    'coliflor cauliflower',
    'espinaca spinach',
    'zanahoria carrot',
    'maiz corn',
    'champiñon mushroom',
    'limon lemon',
    'fresa strawberry',
    'naranja orange',
    'coco coconut',
    'jugo juice',
    'batido smoothie',
    'limonada lemonade',
    'cafe coffee',
    'te tea',
    'espagueti spaghetti',
    'lasana lasagna',
    'boloñesa bolognese',
    'parmesana parmesan parm',
    'albondiga meatball',
    'costilla rib',
    'salchicha sausage',
    'frito frita fried',
    'asado asada roast roasted',
    'relleno rellena stuffed',
    'blanco blanca white',
    'rojo roja red',
    'caliente hot',
    'francesa french',
    'cesar caesar',
    'margarita margherita',
    'peperoni pepperoni',
  ]) {
    const tokens = words(group);

    for (const token of tokens) {
      EQUIVALENT_WORDS.set(token, tokens);
    }
  }

  function equivalent(a, b) {
    if (a === b) return true;

    const group = EQUIVALENT_WORDS.get(a);

    return !!group && group.includes(b);
  }

  function kindFrom(value) {
    const raw = split(value);
    const tokens = raw.map(singularize);
    let first = -1;

    for (let i = 0; i < tokens.length; i++) {
      const word = tokens[i];
      const next = tokens[i + 1];
      const third = tokens[i + 2];

      if (
        word === 'para' ||
        word === 'for' ||
        word === 'con' ||
        word === 'with' ||
        (word === 'de' && next === 'la' && third === 'casa')
      ) {
        break;
      }

      if (STOP.has(raw[i]) || /^\d+$/.test(word)) continue;

      if (first < 0) first = i;

      if (
        (word === 'pastel' || word === 'torta') &&
        next === 'de' &&
        third === 'carne'
      ) {
        return 'meat';
      }

      if (
        (word === 'adobo' && next === 'seco') ||
        (word === 'mezcla' && next === 'de' && third === 'especia') ||
        (word === 'spice' && next === 'mix') ||
        (word === 'dry' && next === 'rub')
      ) {
        return 'seasoning';
      }

      if (
        word === 'crema' &&
        next === 'de' &&
        VEGETABLES.has(third)
      ) {
        return 'soup';
      }

      if (word === 'hot' && next === 'dog') return 'sandwich';
      if (word === 'ice' && next === 'cream') return 'dessert';

      if (
        (word === 'bbq' || word === 'ranch') &&
        next === 'de' &&
        third === 'la' &&
        tokens[i + 3] === 'casa'
      ) {
        return 'sauce';
      }

      if (i === first && (word === 'huevo' || word === 'egg')) {
        let modifier = false;

        for (let j = i + 1; j < tokens.length; j++) {
          if (/^(?:con|with|para|for)$/.test(tokens[j])) break;

          if (
            tokens[j] === 'de' &&
            tokens[j + 1] === 'la' &&
            tokens[j + 2] === 'casa'
          ) {
            break;
          }

          if (KIND_WORDS.has(tokens[j])) {
            modifier = true;
            break;
          }
        }

        if (!modifier) return 'egg';
      }

      if (
        word === 'pan' &&
        /^(?:fried|seared|roasted|fry|sear|roast)$/.test(next || '')
      ) {
        continue;
      }

      const kind = KIND_WORDS.get(word);

      if (kind) return kind;
    }

    return null;
  }

  function titleParts(value) {
    const original = value == null ? '' : String(value);
    const beforeArrow = original.split(/→/)[0];

    let clean = beforeArrow;
    let previous;

    do {
      previous = clean;
      clean = clean.replace(/\([^()]*\)/g, ' ');
    } while (clean !== previous);

    clean = clean.replace(/\(.*$/, ' ').trim();

    if (!normalize(clean)) {
      clean = beforeArrow.replace(/[()]/g, ' ').trim();
    }

    const parts = clean.split('·').map(normalize).filter(Boolean);

    const name = parts.length ? parts[parts.length - 1] : '';

    let kind = kindFrom(name);
    let full = name;
    let match = name;
    let prefix = '';

    // A kind-bearing prefix identifies the dish. Other prefixes are brands.
    for (let i = parts.length - 2; i >= 0; i--) {
      const left = parts[i];
      const leftKind = kindFrom(left);

      if (!leftKind) continue;

      prefix = left;
      kind = leftKind;
      full = left + ' ' + name;

      const head = left
        .split(/\b(?:para|for|de la casa|con|with)\b/)[0]
        .trim();

      match = (head + ' ' + name).trim();

      break;
    }

    if (kind === 'sauce' || kind === 'seasoning') {
      if (!prefix) {
        match = name.split(/\b(?:para|for)\b/)[0].trim();
      }

      const house = /^(bbq|ranch)\s+de la casa\b/.exec(match);

      if (house) match = house[1];
    }

    const core = match.split(/\b(?:con|with)\b/)[0].trim();

    return {
      full: full,
      match: match,
      core: core,
      name: name,
      kind: kind,
      prefix: prefix,
    };
  }

  const TECH_RULES = [
    ['wash-hands', 'lavar (?:las |tus |sus )?manos|wash (?:your |the )?hands'],
    ['weigh', 'pesar|weigh|measure (?:the )?weight'],
    ['chop-onion', '(?:picar|trocear|cortar|chop) {0,5}(?:cebollas?|onions?)'],
    ['mince-garlic', '(?:machacar|mince|picar|triturar|chop) {0,5}(?:ajos?|garlic)'],
    ['dice', '(?:cortar|picar|trocear|cut|chop) {0,5}(?:en |into )?(?:cubos?|cubitos?|dados?|cuadritos?|cubes?)|dice'],
    ['julienne', '(?:cortar|picar|cut) {0,5}(?:en |into )?(?:juliana|julienne)|julienne|en juliana'],
    ['slice', '(?:cortar|cut) {0,5}(?:en |into )?(?:rodajas?|rebanadas?|laminas?|slices?)|rebanar|laminar|slice'],
    ['peel', 'pelar|peel'],
    ['zest', 'rallar (?:la |el )?(?:cascara|piel|corteza|ralladura)|zest'],
    ['grate', 'rallar|grate'],
    ['fold', '(?:incorporar|mezclar|integrar) {0,4}(?:movimientos? envolventes?|forma envolvente)|fold(?: in)?'],
    ['knead', 'amasar|knead'],
    ['roll-dough', '(?:estirar|extender|roll out|roll) {0,5}(?:masa|dough)'],
    ['proof-dough', '(?:fermentar|leudar|levar|proof|rise) {0,5}(?:masa|dough)|(?:dejar|let) {0,4}(?:fermentar|leudar|levar|rise|proof)'],
    ['stand-mixer', '(?:usar|utilizar|batir|mezclar|use|mix) {0,5}(?:batidora|stand mixer|electric mixer)'],
    ['blend', 'licuar|triturar {0,4}(?:licuadora|batidora)|batir {0,4}licuadora|blend|puree'],
    ['whisk', 'batir|whisk|beat'],
    ['season', 'sazonar|condimentar|salpimentar|season'],
    ['marinate', 'marinar|macerar|adobar|marinate'],
    ['bread', 'empanizar|empanar|bread(?:ed|ing)? (?:(?:the|your) )?(?:chicken|fish|meat|cutlets?|fillets?|shrimp)'],
    ['batter', 'rebozar|batter (?:(?:the|your) )?(?:chicken|fish|meat|shrimp|vegetables?)'],
    ['pan-sear', 'sellar|pan sear|pansear|sear'],
    ['flat-top', '(?:asar|cocinar|hacer|dorar|grill|cook) {0,5}(?:a la plancha|plancha|flat top|griddle)|a la plancha|griddle'],
    ['charcoal-grill', '(?:asar|cocinar|hacer) {0,5}(?:a la parrilla|a las brasas|al carbon|parrilla)|charcoal grill|grill|a la parrilla'],
    ['deep-fry', 'freir|deep fry|deepfry|fry|frito|frita|fritos|fritas|fried'],
    ['flame-saute', 'saltear|saltar|sofreir|rehogar|saute|stir fry'],
    ['boil-pasta', 'hervir|boil|(?:cocer|cocinar|cook) {0,5}(?:pasta|spaghetti|espaguetis?|fettuccine|penne|fideos?|noodles?)'],
    ['simmer-sauce', '(?:cocinar|cocer|hervir|mantener|dejar|cook|bring) {0,5}(?:a fuego (?:lento|bajo|suave)|a low simmer|to a simmer|over low heat)|simmer|a fuego lento'],
    ['reduce', 'reducir|reduce'],
    ['steam', '(?:cocer|cocinar|hacer|preparar) {0,5}(?:al vapor|a vapor)|steam|al vapor'],
    ['bake-bread', '(?:hornear|bake) {0,5}(?:pan|panes|bread|loaf|loaves|bollos?)'],
    ['oven-roast', 'hornear|asar|rostizar|roast|bake'],
    ['broil-cheese', 'gratinar|broil'],
    ['smoke', 'ahumar|smoke'],
    ['vacuum-seal', '(?:empacar|envasar|sellar) {0,4}al vacio|vacuum seal'],
    ['sous-vide', 'sous vide|sousvide|(?:cocinar|cocer|cook) {0,4}al vacio|vacuum seal'],
    ['butter-baste', '(?:banar|regar|rociar) {0,5}(?:con )?(?:mantequilla|butter)|baste'],
    ['rest-slice-meat', '(?:reposar|descansar|rest) {0,8}(?:cortar|rebanar|slice|carve)|(?:dejar|let) {0,4}(?:reposar|descansar|rest)'],
    ['probe-temperature', '(?:medir|verificar|comprobar|revisar|tomar|check|measure|probe|insertar|insert) {0,5}(?:termometro|thermometer|temperatura interna|internal temperature|temperature)'],
    ['deglaze', 'desglasar|desglasear|deglaze'],
    ['strain', 'colar|escurrir|strain|drain'],
    ['pour-espresso', '(?:servir|verter|preparar|pour|pull) {0,4}(?:espresso|expreso)'],
    ['plate-tongs', 'emplatar|plate (?:the|your)|servir'],
    ['drizzle-sauce', '(?:rociar|verter|regar|drizzle) {0,5}(?:salsa|sauce)|drizzle'],
    ['garnish', 'decorar|adornar|garnish'],
    ['ice-bath', 'bano (?:maria )?(?:frio|de hielo|de agua helada)|ice bath'],
    ['label-store', 'etiquetar|rotular|label'],
  ];

  const ES_VERBS = (
    'lavar pesar picar trocear cortar machacar triturar rebanar laminar ' +
    'pelar rallar incorporar mezclar integrar amasar estirar extender ' +
    'fermentar leudar levar dejar usar utilizar batir licuar sazonar ' +
    'condimentar salpimentar marinar macerar adobar empanizar empanar ' +
    'rebozar sellar asar cocinar hacer dorar freir saltear saltar ' +
    'sofreir rehogar hervir cocer mantener reducir hornear rostizar ' +
    'gratinar ahumar empacar envasar preparar banar regar rociar ' +
    'reposar descansar medir verificar comprobar revisar tomar insertar ' +
    'desglasar desglasear colar escurrir servir verter emplatar decorar ' +
    'adornar etiquetar rotular evitar'
  ).split(' ');

  const EN_VERBS = (
    'wash weigh measure chop mince cut dice julienne slice peel zest grate ' +
    'fold knead roll proof rise let use mix blend puree whisk beat season ' +
    'marinate bread batter sear grill cook fry saute boil bring simmer ' +
    'reduce steam roast bake broil smoke seal baste rest carve check ' +
    'probe insert deglaze strain drain pour pull plate drizzle garnish ' +
    'label avoid'
  ).split(' ');

  const ES_IRREGULAR = {
    freir: 'frio fries frie freimos freis frien fria frias friamos friais frian fria frieron friendo freido freida freidos freidas frito frita fritos fritas frie freid',
    sofreir: 'sofrio sofries sofrie sofreimos sofreis sofrien sofria sofrias sofriamos sofriais sofrian sofrieron sofriendo sofreido sofrito sofrita sofritos sofritas',
    hervir: 'hiervo hierves hierve hervimos hervis hierven hierva hiervas hirvamos hirvais hiervan hirvio hirvieron hirviendo hervido hervida hervidos hervidas hervid',
    cocer: 'cuezo cueces cuece cocemos coceis cuecen cueza cuezas cozamos cozais cuezan cociendo cocido cocida cocidos cocidas',
    hacer: 'hago haces hace hacemos haceis hacen haga hagas hagamos hagais hagan haz hecho hecha hechos hechas haciendo hice hizo hicieron',
    servir: 'sirvo sirves sirve servimos servis sirven sirva sirvas sirvamos sirvais sirvan sirvio sirvieron sirviendo servido servida',
    medir: 'mido mides mide medimos medis miden mida midas midamos midais midan midio midieron',
    reducir: 'reduzco reduzca reduzcas reduzcamos reduzcais reduzcan redujo redujeron reduciendo',
    verter: 'vierto viertes vierte vierten vierta viertas viertan vertiendo',
    colar: 'cuelo cuelas cuela cuelan cuele cueles cuelen',
    regar: 'riego riegas riega riegan riegue riegues rieguen',
    mantener: 'mantengo mantienes mantiene mantienen mantenga mantengas mantengamos mantengan manten mantuvo manteniendo',
    extender: 'extiendo extiendes extiende extienden extienda extiendas extiendan',
    comprobar: 'compruebo compruebas comprueba comprueban compruebe compruebes comprueben',
  };

  const EN_IRREGULAR = {
    cut: 'cut cutting cuts',
    fry: 'fries frying fried',
    rise: 'rose risen rising rises',
    let: 'let lets letting',
    make: 'made making makes',
    beat: 'beats beating beaten',
    bring: 'brings bringing brought',
    leave: 'leaves leaving left',
    grill: 'grills grilled grilling',
    mix: 'mixes mixed mixing',
    chop: 'chops chopped chopping',
    stir: 'stirs stirred stirring',
    label: 'labels labelled labeling labelling labeled',
  };

  function buildVerbMap(extraSpanish) {
    const forms = new Map();

    function add(form, base) {
      if (form && !forms.has(form)) forms.set(form, base);
    }

    function spanish(base) {
      const stem = base.slice(0, -2);
      const type = base.slice(-2);

      const endings = type === 'ar'
        ? 'o as a amos ais an e es emos eis en ad aba abas abamos abais aban aste aron'
        : type === 'er'
          ? 'o es e emos eis en a as amos ais an ed ia ias iamos iais ian iste io ieron'
          : 'o es e imos is en a as amos ais an id ia ias iamos iais ian iste io ieron';

      add(base, base);

      for (const ending of endings.split(' ')) {
        let root = stem;

        if (/^[ei]/.test(ending) && type === 'ar') {
          if (root.endsWith('c')) root = root.slice(0, -1) + 'qu';
          else if (root.endsWith('g')) root += 'u';
          else if (root.endsWith('z')) root = root.slice(0, -1) + 'c';
        }

        add(root + ending, base);
      }

      add(stem + (type === 'ar' ? 'ando' : 'iendo'), base);

      for (const ending of ['o', 'a', 'os', 'as']) {
        add(stem + (type === 'ar' ? 'ad' : 'id') + ending, base);
      }

      for (const ending of [
        'e', 'as', 'a', 'emos', 'eis', 'an', 'ia', 'ias', 'iamos', 'ian',
      ]) {
        add(base + ending, base);
      }

      const irregular = ES_IRREGULAR[base];

      if (irregular) {
        for (const form of irregular.split(' ')) forms.set(form, base);
      }
    }

    function english(base) {
      add(base, base);

      const irregular = EN_IRREGULAR[base];

      if (irregular) {
        for (const form of irregular.split(' ')) add(form, base);
      }

      if (/[^aeiou]y$/.test(base)) {
        add(base.slice(0, -1) + 'ies', base);
        add(base.slice(0, -1) + 'ied', base);
      } else {
        add(base + (/(?:s|sh|ch|x|z)$/.test(base) ? 'es' : 's'), base);
        add(base + (base.endsWith('e') ? 'd' : 'ed'), base);
      }

      const stem = base.endsWith('e') && !base.endsWith('ee')
        ? base.slice(0, -1)
        : base;

      add(stem + 'ing', base);
    }

    for (const base of ES_VERBS) spanish(base);
    for (const base of extraSpanish) spanish(base);
    for (const base of EN_VERBS) english(base);

    for (const word of [
      'a', 'al', 'de', 'el', 'la', 'las', 'los', 'en', 'con', 'y',
      'pan', 'masa', 'sal', 'salsa', 'pasta', 'agua', 'fuego', 'lento',
      'bajo', 'vapor', 'vacio', 'queso', 'carne', 'pollo', 'ajo',
      'onion', 'garlic', 'hands', 'temperature', 'bread', 'batter',
      'plate', 'rest', 'season', 'smoke',
    ]) {
      forms.delete(word);
    }

    return forms;
  }

  function createTechnique(entries) {
    const available = new Set(entries.map(function (entry) {
      return entry.k;
    }));

    const extraSpanish = new Set();

    for (const entry of entries) {
      const names = [entry.es].concat(array(entry.s));

      for (const name of names) {
        const first = split(name)[0];

        if (
          first &&
          first.length >= 5 &&
          /(?:ar|er|ir)$/.test(first) &&
          !/(?:mixer|butter|water|sugar|pepper|flower|powder|tender|dinner|after|under|over)$/.test(first)
        ) {
          extraSpanish.add(first);
        }
      }
    }

    const verbs = buildVerbMap(extraSpanish);

    function lemma(word) {
      const direct = verbs.get(word);

      if (direct) return direct;

      const stripped = word.replace(
        /(?:selos|selas|selo|sela|los|las|les|nos|me|te|se|lo|la|le)$/,
        ''
      );

      if (
        stripped.length >= 2 &&
        stripped !== word &&
        verbs.has(stripped)
      ) {
        return verbs.get(stripped);
      }

      return word;
    }

    const rules = [];
    const namesByFirst = new Map();

    for (const rule of TECH_RULES) {
      if (!available.has(rule[0])) continue;

      const source = rule[1].replace(/ \{0,(\d+)\}/g, function (_, count) {
        return ' (?:[a-z0-9]+ ){0,' + count + '}';
      });

      rules.push({
        k: rule[0],
        re: new RegExp('^(?:' + source + ')(?= |$)'),
      });
    }

    const weakSingle = new Set((
      'agua water aceite oil sal salt ajo garlic cebolla onion carne meat ' +
      'pollo chicken pescado fish pan bread pasta masa dough salsa sauce ' +
      'queso cheese mantequilla butter ingredientes ingredients comida food ' +
      'plato plate taza cup bowl recipiente horno oven sarten skillet ' +
      'batidora mixer licuadora blender termometro thermometer cuchillo ' +
      'knife manos hands fuego heat temperatura temperature plancha ' +
      'parrilla grill vapor hielo ice reposo rest espresso cafe coffee ' +
      'batter mezcla mix tiempo time listo ready servir serve rebanada ' +
      'slice cubos cubes frito frita frio fria caliente hot cold seco dry ' +
      'cocinar cook cortar cut poner put agregar add remover stir ' +
      'preparar prepare hacer make usar use dejar let paso step'
    ).split(/\s+/));

    const strongEnglish = new Set(EN_VERBS);

    const weakPhraseStart = new Set((
      'el la los las un una the a an de del con with en on in para for ' +
      'agua water aceite oil sal salt ajo garlic cebolla onion carne meat ' +
      'pollo chicken pan bread pasta masa dough salsa sauce queso cheese ' +
      'ingredientes ingredients'
    ).split(/\s+/));

    for (const entry of entries) {
      const seen = new Set();
      const names = [entry.es, entry.en].concat(array(entry.s));

      for (const name of names) {
        const raw = split(name);

        if (!raw.length) continue;

        const tokens = raw.map(lemma);
        const first = tokens[0];
        const literal = tokens.join(' ');

        if (seen.has(literal)) continue;

        seen.add(literal);

        if (tokens.length === 1) {
          if (weakSingle.has(raw[0]) || weakSingle.has(first)) continue;

          if (
            !verbs.has(raw[0]) &&
            !strongEnglish.has(first) &&
            !/(?:ar|er|ir|ando|iendo|ado|ada|ido|ida|ing|ed)$/.test(raw[0])
          ) {
            continue;
          }
        } else if (
          weakPhraseStart.has(raw[0]) &&
          !verbs.has(raw[0]) &&
          !strongEnglish.has(first)
        ) {
          continue;
        }

        pushIndex(namesByFirst, first, {
          k: entry.k,
          tokens: tokens,
        });
      }
    }

    const negators = new Set([
      'no', 'nunca', 'jamas', 'sin', 'evitar', 'avoid', 'dont',
      'not', 'never', 'without', 'neither', 'tampoco',
    ]);

    const reset = new Set([
      'pero', 'sino', 'luego', 'despues', 'entonces', 'but',
      'then', 'instead', 'afterwards', 'posteriormente',
    ]);

    function atPosition(tokens, alias, start) {
      if (start + alias.length > tokens.length) return false;

      for (let j = 0; j < alias.length; j++) {
        if (tokens[start + j] !== alias[j]) return false;
      }

      return true;
    }

    return function tecnica(texto) {
      if (!texto || !available.size) return null;

      const segments = String(texto)
        .replace(/[’']/g, '')
        .split(/[.!?;,:()\n]+/);

      for (const segment of segments) {
        const raw = split(segment);

        if (!raw.length) continue;

        const tokens = raw.map(lemma);

        let negated = false;
        let negationStart = -1;

        for (let i = 0; i < tokens.length; i++) {
          const word = tokens[i];
          const original = raw[i];

          if (reset.has(original)) {
            negated = false;
            continue;
          }

          if (negators.has(word) || negators.has(original)) {
            negated = true;
            negationStart = i;
            continue;
          }

          if (negated) {
            if (
              (original === 'y' || original === 'and') &&
              i > negationStart + 1
            ) {
              negated = false;
              continue;
            }

            if (i - negationStart <= 7) continue;

            negated = false;
          }

          if (
            /^(?:fria|frio|frias|frios)$/.test(original) &&
            i > 0 &&
            !/^(?:y|o|luego|despues|entonces|ahora|finalmente|que|primero)$/.test(raw[i - 1])
          ) {
            continue;
          }

          const tail = tokens.slice(i, i + 14).join(' ');

          let bestKey = null;
          let bestLength = 0;
          let bestPriority = -1;

          for (const rule of rules) {
            const match = rule.re.exec(tail);

            if (!match) continue;

            const length = match[0].split(' ').length;
            const priority = length > 1 ? 3 : 1;

            if (
              length > bestLength ||
              (length === bestLength && priority > bestPriority)
            ) {
              bestKey = rule.k;
              bestLength = length;
              bestPriority = priority;
            }
          }

          const aliases = namesByFirst.get(word);

          if (aliases) {
            for (const alias of aliases) {
              if (!atPosition(tokens, alias.tokens, i)) continue;

              const length = alias.tokens.length;
              const priority = length > 1 ? 2 : 0;

              if (
                length > bestLength ||
                (length === bestLength && priority > bestPriority)
              ) {
                bestKey = alias.k;
                bestLength = length;
                bestPriority = priority;
              }
            }
          }

          if (bestKey) return { k: bestKey };
        }
      }

      return null;
    };
  }

  function crear(list) {
    const source = Array.isArray(list) ? list : [];
    const byKey = new Map();

    for (const entry of source) {
      if (
        entry &&
        entry.k &&
        (
          entry.t === 'd' ||
          entry.t === 'i' ||
          entry.t === 't' ||
          entry.t === 'c'
        )
      ) {
        byKey.set(entry.k, entry);
      }
    }

    const entries = Array.from(byKey.values());
    const dishes = [];
    const techniques = [];

    const categories = new Set();
    const categoryPhrases = new Map();
    const categoryWords = new Map();
    const categoryFrequency = new Map();

    const vocabulary = new Set();
    const foodVocabulary = new Set(FOOD_WORDS);
    const ingredientVocabulary = new Set(FOOD_WORDS);

    const documentFrequency = new Map();
    const ingredientFrequency = new Map();

    const ingredientExact = new Map();
    const ingredientSingles = new Map();

    const titleIndex = new Map();
    const titleExact = new Map();
    const ingredientIndex = new Map();

    const familyIndex = new Map();
    const lengthIndex = new Map();

    const within = makeDistance();

    for (const word of VEGETABLES) {
      ingredientVocabulary.add(word);
      foodVocabulary.add(word);
    }

    for (const word of PROTEIN_WORDS.keys()) {
      ingredientVocabulary.add(word);
      foodVocabulary.add(word);
    }

    for (const word of KIND_WORDS.keys()) {
      foodVocabulary.add(word);
    }

    function registerFood(tokens) {
      for (const word of tokens) {
        vocabulary.add(word);
        foodVocabulary.add(word);
      }
    }

    function entryNames(entry) {
      return [entry.es, entry.en].concat(array(entry.s));
    }

    function addCategoryWord(word, key) {
      if (!categoryWords.has(word)) {
        categoryWords.set(word, new Set());
      }

      categoryWords.get(word).add(key);
      foodVocabulary.add(word);
    }

    function makePhrases(entry) {
      const phrases = new Map();

      function add(value, primary) {
        const tokens = words(value);

        if (!tokens.length) return;

        const exactKey = phraseKey(value);

        if (!exactKey) return;

        const signature = tokens.join(' ');

        let phrase = phrases.get(signature);

        if (!phrase) {
          phrase = {
            tokens: tokens,
            exactKeys: new Set(),
            primaryKeys: new Set(),
            singleKeys: new Set(),
            primary: false,
            weight: 0,
            counts: null,
          };

          phrases.set(signature, phrase);
        }

        phrase.exactKeys.add(exactKey);

        // Removing weak words must never turn a longer entry name
        // into a valid complete one-word alias.
        if (!exactKey.includes(' ')) {
          phrase.singleKeys.add(exactKey);
        }

        if (primary) {
          phrase.primary = true;
          phrase.primaryKeys.add(exactKey);
        }
      }

      add(entry.es, true);
      add(entry.en, true);
      add(String(entry.k).replace(/-/g, ' '), true);

      for (const synonym of array(entry.s)) {
        add(synonym, false);
      }

      return Array.from(phrases.values());
    }

    for (const entry of entries) {
      if (entry.t === 't') {
        techniques.push(entry);
        continue;
      }

      if (entry.t === 'c') {
        categories.add(entry.k);

        const names = entryNames(entry).concat([
          String(entry.k).replace(/^cat-/, '').replace(/-/g, ' '),
        ]);

        for (const name of names) {
          const tokens = words(name);

          if (!tokens.length) continue;

          const signature = tokens.join(' ');

          if (!categoryPhrases.has(signature)) {
            categoryPhrases.set(signature, entry.k);
          }

          for (const word of new Set(tokens)) {
            vocabulary.add(word);
            addCategoryWord(word, entry.k);
          }
        }

        continue;
      }

      if (entry.t === 'i') {
        const seen = new Set();

        const names = entryNames(entry).concat([
          String(entry.k).replace(/-/g, ' '),
        ]);

        for (let i = 0; i < names.length; i++) {
          const tokens = words(names[i]);

          if (!tokens.length) continue;

          registerFood(tokens);

          for (const word of tokens) ingredientVocabulary.add(word);

          const signature = phraseKey(names[i]);

          if (!signature || seen.has(signature)) continue;

          seen.add(signature);

          const ingredient = {
            k: entry.k,
            primary: i < 2 || i === names.length - 1,
            order: ingredientExact.size,
          };

          pushIndex(ingredientExact, signature, ingredient);

          if (!signature.includes(' ')) {
            pushIndex(ingredientSingles, signature, ingredient);
          }
        }

        continue;
      }

      const phrases = makePhrases(entry);

      if (!phrases.length) continue;

      const titleWords = new Set();
      const primaryNames = [];
      const exactNames = new Map();

      for (const phrase of phrases) {
        for (const word of phrase.tokens) titleWords.add(word);

        for (const key of phrase.exactKeys) {
          const rank = phrase.primaryKeys.has(key) ? 2 : 1;

          if (rank > (exactNames.get(key) || 0)) {
            exactNames.set(key, rank);
          }
        }
      }

      for (const name of [entry.es, entry.en]) {
        const tokens = words(name);

        if (tokens.length) primaryNames.push(tokens);
      }

      if (!primaryNames.length) {
        const tokens = words(entry.k);

        if (tokens.length) primaryNames.push(tokens);
      }

      const tags = uniqueWords(entry.i);
      const negatives = negativePhrases(entry.n);

      registerFood(titleWords);
      registerFood(tags);

      for (const word of titleWords) {
        addCount(documentFrequency, word);
      }

      for (const word of tags) {
        addCount(ingredientFrequency, word);
        ingredientVocabulary.add(word);
      }

      const proteinText = normalize(
        [entry.es, entry.en, entry.k].filter(Boolean).join(' ')
      );

      let protein = proteins(words(proteinText), proteinText);

      if (!protein.size && tags.length) {
        const fromTags = proteins(tags, tags.join(' '));

        if (fromTags.size === 1 && !fromTags.has('veg')) {
          protein = fromTags;
        }
      }

      const dish = {
        k: entry.k,
        c: normalize(entry.c) || null,
        phrases: phrases,
        exactNames: exactNames,
        titleWords: titleWords,
        primaryNames: primaryNames,
        tags: tags,
        tagWeight: 0,
        negatives: negatives,
        protein: protein,
        order: dishes.length,
      };

      dishes.push(dish);

      for (const word of titleWords) {
        pushIndex(titleIndex, word, dish);
      }

      for (const key of exactNames.keys()) {
        pushIndex(titleExact, key, dish);
      }

      for (const word of tags) {
        pushIndex(ingredientIndex, word, dish);
      }
    }

    const dishCount = dishes.length;
    const idf = new Map();
    const ingredientIdf = new Map();

    for (const word of vocabulary) {
      const df = documentFrequency.get(word) || 0;
      const ingredientDf = ingredientFrequency.get(word) || 0;

      idf.set(word, 1 + Math.log((dishCount + 1) / (df + 1)));

      ingredientIdf.set(
        word,
        1 + Math.log((dishCount + 1) / (ingredientDf + 1))
      );
    }

    const unknownWeight = 1 + Math.log(dishCount + 1);

    function titleWeight(word) {
      return idf.get(word) || unknownWeight;
    }

    function tagWeight(word) {
      return ingredientIdf.get(word) || unknownWeight;
    }

    function weightedPhrase(tokens) {
      const counts = new Map();

      for (const word of tokens) addCount(counts, word);

      return {
        tokens: tokens,
        weight: sum(tokens, titleWeight),
        counts: counts,
      };
    }

    for (const dish of dishes) {
      for (const phrase of dish.phrases) {
        const weighted = weightedPhrase(phrase.tokens);

        phrase.weight = weighted.weight;
        phrase.counts = weighted.counts;
      }

      dish.tagWeight = sum(dish.tags, tagWeight);
      dish.primaryNames = dish.primaryNames.map(weightedPhrase);
    }

    // Index complete ingredient names as well as dish words for typos.
    const spellingWords = new Set([
      ...titleIndex.keys(),
      ...ingredientSingles.keys(),
    ]);

    for (const word of spellingWords) {
      if (word.length <= 3) continue;

      const item = {
        word: word,
        family: family(word),
        weight: titleWeight(word),
      };

      pushIndex(familyIndex, item.family, item);
      pushIndex(lengthIndex, word.length, item);
    }

    for (const key of Object.keys(CATEGORY_GROUPS)) {
      if (!categories.has(key)) continue;

      for (const word of words(CATEGORY_GROUPS[key])) {
        addCategoryWord(word, key);
      }
    }

    for (const [word, keys] of categoryWords) {
      categoryFrequency.set(word, keys.size);
    }

    const fuzzyCache = new Map();
    const CACHE_LIMIT = 2048;

    function alternatives(word) {
      // A recognized food word must not be corrected into another food.
      if (
        vocabulary.has(word) ||
        ingredientVocabulary.has(word) ||
        word.length <= 3
      ) {
        return spellingWords.has(word)
          ? [{ word: word, quality: 1, weight: titleWeight(word) }]
          : [];
      }

      const cached = fuzzyCache.get(word);

      if (cached) return cached;

      const found = new Map();
      const spelling = family(word);
      const relatives = familyIndex.get(spelling);

      if (relatives) {
        for (const item of relatives) {
          found.set(item.word, {
            word: item.word,
            quality: 0.95,
            weight: item.weight,
          });
        }
      }

      const lower = Math.max(4, word.length - 2);
      const upper = word.length + 2;

      for (let length = lower; length <= upper; length++) {
        const bucket = lengthIndex.get(length);

        if (!bucket) continue;

        for (const item of bucket) {
          if (found.has(item.word)) continue;

          const familyLength = Math.max(
            spelling.length,
            item.family.length
          );

          const useFamily = (
            spelling.length >= 4 &&
            item.family.length >= 4
          );

          let quality = 0;

          if (
            within(word, item.word, 1) ||
            (useFamily && within(spelling, item.family, 1))
          ) {
            quality = 0.8;
          } else if (
            useFamily &&
            word[0] === item.word[0] &&
            spelling[0] === item.family[0] &&
            familyLength >= 10 &&
            within(spelling, item.family, 2)
          ) {
            quality = 0.8;
          }

          if (quality) {
            found.set(item.word, {
              word: item.word,
              quality: quality,
              weight: item.weight,
            });
          }
        }
      }

      const result = Array.from(found.values());

      result.sort(function (a, b) {
        return (
          b.quality - a.quality ||
          b.weight - a.weight ||
          a.word.localeCompare(b.word)
        );
      });

      if (fuzzyCache.size >= CACHE_LIMIT) {
        fuzzyCache.delete(fuzzyCache.keys().next().value);
      }

      fuzzyCache.set(word, result);

      return result;
    }

    function buildTitle(tokens) {
      const items = [];
      const candidates = new Set();
      const resolved = [];

      let weight = 0;
      let food = false;

      for (const word of tokens) {
        const options = alternatives(word);
        const matches = new Map();
        const spellingMatches = new Map();

        let wordWeight = titleWeight(word);

        if (
          foodVocabulary.has(word) ||
          options.length ||
          KIND_WORDS.has(word) ||
          PROTEIN_WORDS.has(word)
        ) {
          food = true;
        }

        if (!vocabulary.has(word) && options.length) {
          wordWeight = options[0].weight;
        }

        matches.set(word, 1);
        spellingMatches.set(word, 1);

        for (const option of options) {
          matches.set(option.word, option.quality);
          spellingMatches.set(option.word, option.quality);
        }

        // Translations can align multiword phrases. They never establish
        // complete one-word name equality.
        for (const [matchedWord, quality] of spellingMatches) {
          const equivalents = EQUIVALENT_WORDS.get(matchedWord);

          if (!equivalents) continue;

          for (const other of equivalents) {
            if (other === matchedWord) continue;

            const translatedQuality = quality * 0.93;

            if (translatedQuality > (matches.get(other) || 0)) {
              matches.set(other, translatedQuality);
            }
          }
        }

        for (const matchedWord of matches.keys()) {
          const postings = titleIndex.get(matchedWord);

          if (postings) {
            for (const dish of postings) candidates.add(dish);
          }
        }

        resolved.push(options.length ? options[0].word : word);

        items.push({
          word: word,
          weight: wordWeight,
          matches: matches,
          spellingMatches: spellingMatches,
        });

        weight += wordWeight;
      }

      return {
        items: items,
        weight: weight,
        candidates: candidates,
        food: food,
        resolved: resolved,
      };
    }

    // Maximum-weight one-to-one assignment with zero-weight dummy columns.
    function assignment(matrix, width) {
      const n = matrix.length;
      const m = Math.max(n, width);

      const u = new Float64Array(n + 1);
      const v = new Float64Array(m + 1);
      const p = new Int32Array(m + 1);
      const way = new Int32Array(m + 1);

      for (let i = 1; i <= n; i++) {
        p[0] = i;

        let j0 = 0;

        const minimum = new Float64Array(m + 1);
        const used = new Uint8Array(m + 1);

        minimum.fill(Infinity);

        do {
          used[j0] = 1;

          const i0 = p[j0];

          let delta = Infinity;
          let j1 = 0;

          for (let j = 1; j <= m; j++) {
            if (used[j]) continue;

            const value = j <= width ? matrix[i0 - 1][j - 1] : 0;
            const cost = -value - u[i0] - v[j];

            if (cost < minimum[j]) {
              minimum[j] = cost;
              way[j] = j0;
            }

            if (minimum[j] < delta) {
              delta = minimum[j];
              j1 = j;
            }
          }

          for (let j = 0; j <= m; j++) {
            if (used[j]) {
              u[p[j]] += delta;
              v[j] -= delta;
            } else {
              minimum[j] -= delta;
            }
          }

          j0 = j1;
        } while (p[j0] !== 0);

        do {
          const j1 = way[j0];

          p[j0] = p[j1];
          j0 = j1;
        } while (j0 !== 0);
      }

      let total = 0;

      for (let j = 1; j <= width; j++) {
        if (p[j]) total += matrix[p[j] - 1][j - 1];
      }

      return total;
    }

    function alignedWeight(title, phrase) {
      if (!title.items.length || !phrase.tokens.length) return 0;

      const rows = [];

      for (const item of title.items) {
        const row = [];

        let positive = false;

        for (const word of phrase.tokens) {
          const quality = item.matches.get(word) || 0;

          const value = quality * Math.min(
            item.weight,
            titleWeight(word)
          );

          row.push(value);

          if (value > 0) positive = true;
        }

        if (positive) rows.push(row);
      }

      if (!rows.length) return 0;

      if (rows.length === 1) {
        let best = 0;

        for (const value of rows[0]) {
          if (value > best) best = value;
        }

        return best;
      }

      if (phrase.tokens.length === 1) {
        let best = 0;

        for (const row of rows) {
          if (row[0] > best) best = row[0];
        }

        return best;
      }

      return assignment(rows, phrase.tokens.length);
    }

    function primaryCoverage(dish, title) {
      if (!title.weight) return 0;

      let best = 0;

      for (const name of dish.primaryNames) {
        const covered = alignedWeight(title, name);
        const ratio = covered / title.weight;

        if (ratio > best) best = ratio;
      }

      return Math.min(1, best);
    }

    function ingredientEvidence(dish, ingredientSet, ingredientTotal) {
      if (!dish.tags.length || !ingredientSet.size) {
        return { count: 0, score: 0 };
      }

      let count = 0;
      let matched = 0;

      for (const word of dish.tags) {
        if (!ingredientSet.has(word)) continue;

        count++;
        matched += tagWeight(word);
      }

      if (!count) return { count: 0, score: 0 };

      const denominator = ingredientTotal + dish.tagWeight;

      return {
        count: count,
        score: denominator ? (2 * matched) / denominator : 0,
      };
    }

    function containsPhrase(tokens, set) {
      for (const word of tokens) {
        if (!set.has(word)) return false;
      }

      return true;
    }

    function hasNegative(negatives, titleSet, ingredientSets) {
      for (const phrase of negatives) {
        if (containsPhrase(phrase, titleSet)) return true;

        for (const ingredient of ingredientSets) {
          if (containsPhrase(phrase, ingredient)) return true;
        }
      }

      return false;
    }

    function itemMatchesPhrase(item, phrase) {
      if (!item) return false;

      for (const word of item.matches.keys()) {
        if (phrase.counts.has(word)) return true;
      }

      return false;
    }

    function titleMatchesWord(title, word) {
      return title.items.some(function (item) {
        return item.matches.has(word);
      });
    }

    function hasSpecificMatch(title, phrase) {
      for (const item of title.items) {
        for (const word of item.matches.keys()) {
          if (phrase.counts.has(word) && !GENERIC_WORDS.has(word)) {
            return true;
          }
        }
      }

      return false;
    }

    function matchedItemCount(title, phrase) {
      const rows = [];

      for (const item of title.items) {
        const row = phrase.tokens.map(function (word) {
          return item.matches.has(word) ? 1 : 0;
        });

        if (row.some(Boolean)) rows.push(row);
      }

      return rows.length ? assignment(rows, phrase.tokens.length) : 0;
    }

    function phraseScore(title, phrase) {
      if (!title.weight || !phrase.weight) return 0;

      const matched = alignedWeight(title, phrase);

      if (matched <= 0) return 0;

      let score = (2 * matched) / (title.weight + phrase.weight);

      if (
        title.items.length > 1 &&
        matched + 1e-9 < title.weight &&
        !hasSpecificMatch(title, phrase)
      ) {
        const hasModifier = title.items.some(function (item) {
          return (
            !GENERIC_WORDS.has(item.word) &&
            !itemMatchesPhrase(item, phrase)
          );
        });

        if (hasModifier) score = Math.min(score, 0.59);
      }

      return Math.min(1, score);
    }

    function knownFoodWord(word) {
      return (
        ingredientVocabulary.has(word) ||
        foodVocabulary.has(word) ||
        VEGETABLES.has(word) ||
        PROTEIN_WORDS.has(word) ||
        KIND_WORDS.has(word)
      );
    }

    // Only the identifying "de" complement is mandatory.
    // Accompaniments introduced by "con" or "with" remain optional.
    function mainModifier(value) {
      const raw = split(value);

      let hasHead = false;

      for (let i = 0; i < raw.length; i++) {
        const word = raw[i];

        if (/^(?:con|with|para|for)$/.test(word)) break;

        if (
          hasHead &&
          (word === 'de' || word === 'del' || word === 'of')
        ) {
          for (let j = i + 1; j < raw.length; j++) {
            const next = raw[j];

            if (/^(?:con|with|para|for|de|del|of)$/.test(next)) break;
            if (STOP.has(next) || /^\d+$/.test(next)) continue;

            const token = singularize(next);

            if (knownFoodWord(token)) {
              return buildTitle([token]).items[0];
            }

            const options = alternatives(token);

            if (options.length && knownFoodWord(options[0].word)) {
              return buildTitle([token]).items[0];
            }

            // An unknown first modifier is not replaced by a later noun.
            return null;
          }

          return null;
        }

        if (!STOP.has(word) && !/^\d+$/.test(word)) hasHead = true;
      }

      return null;
    }

    function modifierIsVegetable(modifier) {
      if (!modifier) return false;

      for (const word of modifier.spellingMatches.keys()) {
        if (VEGETABLES.has(word) || PROTEIN_WORDS.get(word) === 'veg') {
          return true;
        }
      }

      return false;
    }

    function titleProteins(parts, core, modifier) {
      const raw = parts.core || parts.match;
      const tokens = core.items.length
        ? core.resolved
        : words(parts.match);

      const groups = proteins(tokens, raw);

      // Shape and cut names can describe vegetable substitutes.
      // "Alitas de coliflor" should not inherit poultry from "alitas".
      if (
        modifierIsVegetable(modifier) &&
        /^(?:alita|ala|wing|nugget|filete|steak|costilla|rib|hamburguesa|burger|alb[oó]ndiga|meatball)$/.test(
          tokens[0] || ''
        )
      ) {
        return new Set(['veg']);
      }

      if (modifier) {
        for (const word of modifier.spellingMatches.keys()) {
          const group = PROTEIN_WORDS.get(word);

          if (
            group &&
            /^(?:alita|ala|wing|nugget|filete|costilla|rib|steak)$/.test(
              tokens[0] || ''
            )
          ) {
            return new Set([group]);
          }
        }
      }

      return groups;
    }

    function singleNameQuality(item, phrase) {
      if (!item || !phrase.singleKeys.size) return 0;

      let quality = 0;

      for (const key of phrase.singleKeys) {
        const value = item.spellingMatches.get(key) || 0;

        if (value > quality) quality = value;
      }

      return quality;
    }

    function compatibleKind(kind, dishKind) {
      if (!kind || !dishKind || kind === dishKind) return true;

      const normalized = dishKind.replace(/^cat /, '');
      const category = KIND_CATEGORY[kind];

      if (category && category.replace(/^cat-/, '') === normalized) {
        return true;
      }

      return false;
    }

    function qualifiesPhrase(context, phrase) {
      const title = context.title;

      if (!title.items.length) return false;

      if (context.single) {
        return singleNameQuality(title.items[0], phrase) > 0;
      }

      // Both heads must be supported by this same phrase.
      if (!itemMatchesPhrase(title.items[0], phrase)) return false;

      if (!titleMatchesWord(title, phrase.tokens[0])) return false;

      if (
        context.modifier &&
        !itemMatchesPhrase(context.modifier, phrase)
      ) {
        return false;
      }

      const matched = matchedItemCount(title, phrase);

      if (matched >= 2) return true;

      // A complete one-word alias remains valid with an accompaniment.
      if (
        context.hasAccompaniment &&
        context.core.items.length === 1 &&
        singleNameQuality(context.core.items[0], phrase) > 0
      ) {
        return true;
      }

      return false;
    }

    function scoreDish(dish, context) {
      const exact = dish.exactNames.get(context.exactKey) || 0;

      const evidence = ingredientEvidence(
        dish,
        context.ingredientSet,
        context.ingredientTotal
      );

      const title = context.title;

      if (exact) {
        return {
          k: dish.k,
          puntaje: 1,
          nivel: 'exacto',
          auto: true,
          exact: exact,
          coverage: primaryCoverage(dish, title),
          kindMatch: Number(!!context.kind && context.kind === dish.c),
          evidence: evidence.score,
          dish: true,
          order: dish.order,
        };
      }

      if (
        hasNegative(
          dish.negatives,
          context.negativeTitle,
          context.ingredientSets
        )
      ) {
        return null;
      }

      const kindOK = compatibleKind(context.kind, dish.c);
      const proteinOK = !incompatible(context.protein, dish.protein);

      let bestSuggestion = 0;
      let bestEligible = 0;

      if (title.items.length) {
        if (!title.food && !context.kind) return null;

        for (const phrase of dish.phrases) {
          let score = phraseScore(title, phrase);

          if (!score) continue;

          if (score > bestSuggestion) bestSuggestion = score;

          if (!qualifiesPhrase(context, phrase)) continue;

          if (context.single) {
            // A full alias, including a misspelled one, carries its own
            // identity even when the entry has a broader category.
            score = singleNameQuality(title.items[0], phrase);
          } else {
            if (!kindOK || !proteinOK) continue;

            if (
              context.hasAccompaniment &&
              context.core.items.length &&
              itemMatchesPhrase(context.core.items[0], phrase) &&
              titleMatchesWord(context.core, phrase.tokens[0])
            ) {
              const coreMatches = matchedItemCount(context.core, phrase);

              if (
                coreMatches >= 2 ||
                (
                  context.core.items.length === 1 &&
                  singleNameQuality(context.core.items[0], phrase) > 0
                )
              ) {
                const coreScore = phraseScore(context.core, phrase);

                // Prefer a phrase that also identifies the accompaniment.
                score = Math.max(score, coreScore * 0.94);
              }
            }

            // A phrase whose complete token set matches can survive
            // spelling variation and bilingual word-frequency differences.
            const matched = matchedItemCount(title, phrase);

            if (
              matched === title.items.length &&
              matched === phrase.tokens.length &&
              matched >= 2
            ) {
              score = Math.max(score, 0.8);
            }
          }

          if (score > bestEligible) bestEligible = score;
        }
      } else {
        // Ingredient-only dish inference is restricted to genuinely
        // untitled recipes. A typed name must pass the title rules.
        if (
          context.hasTypedName ||
          evidence.count < 2 ||
          context.distinctIngredientCount < 2
        ) {
          return null;
        }

        let supportingIngredients = 0;

        for (const tokens of context.distinctIngredientLists) {
          if (tokens.some(function (word) {
            return dish.tags.includes(word);
          })) {
            supportingIngredients++;
          }
        }

        if (supportingIngredients < 2) return null;

        bestEligible = evidence.score;
        bestSuggestion = evidence.score;
      }

      const bonus = title.items.length ? 0.1 * evidence.score : 0;

      function withBonus(score) {
        if (!score) return 0;

        return Math.min(
          1 - Number.EPSILON,
          score + (1 - score) * bonus
        );
      }

      const eligibleScore = withBonus(bestEligible);
      const suggestionScore = withBonus(bestSuggestion);

      const auto = eligibleScore >= 0.6;
      const score = auto ? eligibleScore : suggestionScore;

      if (score < 0.45) return null;

      return {
        k: dish.k,
        puntaje: score,
        nivel: score >= 0.75 ? 'parecido' : 'familia',
        auto: auto,
        exact: 0,
        coverage: primaryCoverage(dish, title),
        kindMatch: Number(!!context.kind && context.kind === dish.c),
        evidence: evidence.score,
        dish: true,
        order: dish.order,
      };
    }

    function categoryFrom(tokens) {
      if (!tokens.length || !categories.size) return null;

      const direct = categoryPhrases.get(tokens.join(' '));

      if (direct) return direct;

      const votes = new Map();

      for (const word of new Set(tokens)) {
        const keys = categoryWords.get(word);

        if (!keys) continue;

        const weight = titleWeight(word) / (categoryFrequency.get(word) || 1);

        for (const key of keys) {
          votes.set(key, (votes.get(key) || 0) + weight);
        }
      }

      let best = null;
      let bestScore = 0;

      for (const [key, score] of votes) {
        if (score > bestScore) {
          best = key;
          bestScore = score;
        }
      }

      return best;
    }

    function kindCategory(kind) {
      const key = KIND_CATEGORY[kind];

      return key && categories.has(key) ? key : null;
    }

    function proteinCategory(groups) {
      for (const group of groups) {
        const key = PROTEIN_CATEGORY[group];

        if (categories.has(key)) return key;
      }

      return null;
    }

    function distinctIngredientLists(lists) {
      const result = [];
      const seen = new Set();

      for (const tokens of lists) {
        if (!tokens.length) continue;

        const signature = Array.from(new Set(tokens)).sort().join(' ');

        if (seen.has(signature)) continue;

        seen.add(signature);
        result.push(tokens);
      }

      return result;
    }

    function ingredientCategory(ingredientLists) {
      const votes = new Map();

      for (const tokens of ingredientLists) {
        const keys = new Set();

        // Each distinct ingredient casts at most one vote per category.
        const groups = proteins(tokens, tokens.join(' '));

        for (const group of groups) {
          const key = PROTEIN_CATEGORY[group];

          if (key && categories.has(key)) keys.add(key);
        }

        for (const word of new Set(tokens)) {
          const wordKeys = categoryWords.get(word);

          if (wordKeys) {
            for (const key of wordKeys) keys.add(key);
          }

          const kind = KIND_WORDS.get(word);
          const kindKey = kindCategory(kind);

          if (kindKey) keys.add(kindKey);

          if (
            VEGETABLES.has(word) &&
            categories.has('cat-vegetarian')
          ) {
            keys.add('cat-vegetarian');
          }
        }

        for (const key of keys) addCount(votes, key);
      }

      let best = null;
      let bestCount = 1;
      let tied = false;

      for (const [key, count] of votes) {
        if (count > bestCount) {
          best = key;
          bestCount = count;
          tied = false;
        } else if (count === bestCount) {
          tied = true;
        }
      }

      return best && !tied ? best : null;
    }

    function categoryFallback(context) {
      if (!categories.size) return null;

      // Keep the provenance of the category separate from its score.
      const titleKind = kindCategory(context.kind);

      const titleProtein = proteinCategory(context.protein);

      const fromIngredients = ingredientCategory(
        context.distinctIngredientLists
      );

      const supported = titleKind || titleProtein || fromIngredients;

      if (supported) {
        return {
          k: supported,
          puntaje: 0.35,
          nivel: 'categoria',
          auto: true,
        };
      }

      const fromMetadata =
        context.explicitCategory ||
        kindCategory(context.categoryKind) ||
        categoryFrom(context.category);

      if (fromMetadata) {
        return {
          k: fromMetadata,
          puntaje: 0.35,
          nivel: 'categoria',
          auto: false,
        };
      }

      return null;
    }

    function compare(a, b) {
      return (
        Number(b.auto) - Number(a.auto) ||
        b.puntaje - a.puntaje ||
        Number(b.dish) - Number(a.dish) ||
        b.coverage - a.coverage ||
        b.kindMatch - a.kindMatch ||
        b.exact - a.exact ||
        b.evidence - a.evidence ||
        a.order - b.order
      );
    }

    function publicResult(result) {
      return {
        k: result.k,
        puntaje: result.puntaje,
        nivel: result.nivel,
        auto: !!result.auto,
      };
    }

    function ingredientText(value) {
      if (value == null) return '';

      if (typeof value !== 'object') return String(value);

      return String(
        value.nombre ||
        value.name ||
        value.ingrediente ||
        value.ingredient ||
        value.texto ||
        value.text ||
        ''
      );
    }

    function search(receta, max, bestOnly) {
      const recipe = typeof receta === 'string'
        ? { titulo: receta }
        : receta || {};

      const parts = titleParts(recipe.titulo);
      const titleTokens = words(parts.match);
      const coreTokens = words(parts.core);

      const ingredientValues = array(recipe.ingredientes).map(ingredientText);
      const ingredientLists = ingredientValues.map(words);

      const ingredientSets = ingredientValues.map(function (value) {
        return new Set(split(value).map(singularize));
      });

      const distinctLists = distinctIngredientLists(ingredientLists);
      const ingredients = uniqueWords(ingredientValues);
      const category = words(recipe.categoria);
      const exactKey = phraseKey(parts.full);

      if (
        !titleTokens.length &&
        !ingredients.length &&
        !category.length &&
        !parts.kind
      ) {
        return [];
      }

      const title = buildTitle(titleTokens);
      const core = buildTitle(coreTokens);
      const modifier = mainModifier(parts.core);

      const ingredientSet = new Set(ingredients);

      const recognizableIngredients = ingredients.filter(function (word) {
        return foodVocabulary.has(word) || ingredientIndex.has(word);
      });

      const categoryName = normalize(recipe.categoria);

      const categoryKind = Object.prototype.hasOwnProperty.call(
        KIND_CATEGORY,
        categoryName
      )
        ? categoryName
        : kindFrom(categoryName);

      const categoryKey = categoryName.replace(/\s+/g, '-');

      const explicitCategory = categories.has(categoryKey)
        ? categoryKey
        : null;

      const context = {
        title: title,
        core: core,
        single: titleTokens.length === 1,
        hasTypedName: words(parts.full).length > 0,
        hasAccompaniment: /\b(?:con|with)\b/.test(parts.match),
        modifier: modifier,
        exactKey: exactKey,
        kind: parts.kind,
        negativeTitle: new Set(split(parts.full).map(singularize)),
        distinctIngredientLists: distinctLists,
        distinctIngredientCount: distinctLists.length,
        ingredientSets: ingredientSets,
        ingredientSet: ingredientSet,
        ingredientTotal: sum(recognizableIngredients, tagWeight),
        category: category,
        categoryKind: categoryKind,
        explicitCategory: explicitCategory,
        protein: titleProteins(parts, core, modifier),
      };

      const candidates = new Set(title.candidates);

      const exactDishes = titleExact.get(exactKey);

      if (exactDishes) {
        for (const dish of exactDishes) candidates.add(dish);
      }

      if (
        !context.hasTypedName &&
        !titleTokens.length &&
        !context.kind &&
        distinctLists.length >= 2 &&
        recognizableIngredients.length >= 2
      ) {
        const counts = new Map();

        for (const word of recognizableIngredients) {
          const postings = ingredientIndex.get(word);

          if (!postings) continue;

          for (const dish of postings) {
            const count = (counts.get(dish) || 0) + 1;

            counts.set(dish, count);

            if (count === 2) candidates.add(dish);
          }
        }
      }

      const results = [];
      let best = null;

      function accept(result) {
        if (!result) return;

        if (result.auto && (!best || compare(result, best) < 0)) {
          best = result;
        }

        if (!bestOnly) results.push(result);
      }

      for (const dish of candidates) {
        accept(scoreDish(dish, context));
      }

      function acceptIngredients(entries, quality, exact) {
        if (!entries) return;

        for (const ingredient of entries) {
          accept({
            k: ingredient.k,
            puntaje: quality,
            nivel: exact ? 'exacto' : 'parecido',
            auto: true,
            exact: exact ? (ingredient.primary ? 2 : 1) : 0,
            coverage: 1,
            kindMatch: 0,
            evidence: 0,
            dish: false,
            order: dishes.length + ingredient.order,
          });
        }
      }

      if (titleTokens.length && exactKey) {
        const exactIngredients = ingredientExact.get(exactKey);

        acceptIngredients(exactIngredients, 1, true);

        if (context.single && !exactIngredients) {
          const item = title.items[0];

          for (const [word, quality] of item.spellingMatches) {
            const entries = ingredientSingles.get(word);

            if (!entries) continue;

            // Weak title decoration may disappear from the query.
            // The stored ingredient name must still be complete.
            acceptIngredients(
              entries,
              quality === 1 ? 1 - Number.EPSILON : quality,
              false
            );
          }
        }
      }

      const fallback = best ? null : categoryFallback(context);

      if (bestOnly) {
        if (best) return [publicResult(best)];

        return fallback ? [fallback] : [];
      }

      results.sort(compare);

      const output = [];
      const seen = new Set();

      // A valid fallback takes precedence over unsafe dish suggestions.
      if (fallback) {
        output.push(fallback);
        seen.add(fallback.k);
      }

      for (const result of results) {
        if (output.length >= max) break;
        if (seen.has(result.k)) continue;

        seen.add(result.k);
        output.push(publicResult(result));
      }

      return output;
    }

    function buscar(receta, max = 6) {
      const limit = max == null ? 6 : Math.floor(Number(max));

      if (!(limit > 0)) return [];

      return search(receta, limit, false);
    }

    function mejorTitulo(receta) {
      const results = search(receta, 1, true);
      return results.length ? results[0] : null;
    }

    // Quita destinos, exclusiones y salsas sin borrar el nombre del plato.
    function limpiar(titulo) {
      return String(titulo || '')
        .replace(/(^|\s)(?:para|for|sin|without)\s+[^·|(,:]*/gi, ' ')
        .replace(/(\S.*?)\s+(?:en|in)\s+(?:salsa|sauce)\b(?:\s+[^·|(,:]*)?/gi, '$1')
        .trim();
    }

    const PROCESO = /^\s*(?:c[oó]mo|how\s+to|mise\s+en\s+place|relleno|filling|cortar|limpiar|lavar|guardar|enfriar|descongelar|t[eé]cnica|plan)(?:\s|[·|(:,-]|$)/i;
    const SIN_PLATO_GENERAL = /(?:^|\s)(?:tacos?|burritos?|empanadas?|arepas?|tamal(?:es)?|quesadillas?|enchiladas?)(?:\s|[·|(),:.-]|$)/i;

    function mejor(receta) {
      const r = receta || {};
      const original = String(r.titulo || '').trim();
      const dudoso = PROCESO.test(original);
      const entero = mejorTitulo(r);
      if (!dudoso && entero && entero.nivel === 'exacto' && entero.auto) return entero;

      const titulo = limpiar(original);
      const primero = titulo === original ? entero : mejorTitulo(Object.assign({}, r, { titulo: titulo }));
      if (!dudoso && primero && primero.nivel !== 'categoria' && primero.auto && primero.puntaje >= 0.68) return primero;

      // «Cheesecake de la abuela» solo admite una coincidencia exacta con un plato.
      if (!dudoso) {
        const todas = words(titulo);
        const esComida = function (w) { return foodVocabulary.has(w) || alternatives(w).length > 0; };
        const comida = todas.filter(esComida);
        if (comida.length && comida.length < todas.length && esComida(todas[0])) {
          const segundo = mejorTitulo(Object.assign({}, r, { titulo: comida.join(' ') }));
          if (segundo && segundo.auto && segundo.nivel === 'exacto' && byKey.get(segundo.k)?.t === 'd') return segundo;
        }
      }

      if (!primero) return null;
      // Los procesos y las coincidencias dudosas se ofrecen como sugerencias.
      const sinPlato = primero.nivel === 'categoria' && SIN_PLATO_GENERAL.test(titulo);
      const flojo = primero.nivel !== 'categoria' && !(primero.puntaje >= 0.68);
      return dudoso || sinPlato || flojo ? Object.assign({}, primero, { auto: false }) : primero;
    }

    

    const tecnica = createTechnique(techniques);

    return { buscar, mejor, tecnica };
  }

  return { crear };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Biblio;
}

if (typeof window !== 'undefined') {
  window.Biblio = Biblio;
}
