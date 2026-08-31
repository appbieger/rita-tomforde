const Image = require('@11ty/eleventy-img');

// Breiten für die responsive Bildausgabe.
// 1600 ist neu und dient der Lightbox: dort hing vorher das Originalfoto
// (bis 4,6 MB) am Link. eleventy-img skaliert nicht hoch, kleinere Quellen
// liefern also einfach ihre Originalbreite.
const IMAGE_WIDTHS = [300, 600, 900, 1600];

const IMAGE_OPTIONS = {
  widths: IMAGE_WIDTHS,
  formats: ['webp', 'jpeg'],
  outputDir: './_site/img/',
  urlPath: '/img/',
};

// Image shortcode for responsive image generation
async function imageShortcode(
  src,
  alt,
  widths = IMAGE_WIDTHS,
  sizes = '(min-width: 400px) 33.3vw, 100vw'
) {
  // Validate alt text for accessibility
  if (!alt) {
    throw new Error(`Missing alt text for image: ${src}`);
  }

  let metadata = await Image(src, { ...IMAGE_OPTIONS, widths });

  return Image.generateHTML(metadata, {
    alt,
    sizes,
    loading: 'lazy',
    decoding: 'async',
  });
}

// Liefert die URL der größten erzeugten Variante eines Bildes.
// Gedacht für Lightbox-Links und og:image, damit dort nicht das
// unkomprimierte Original ausgeliefert wird.
async function imageUrlShortcode(src, format = 'jpeg') {
  const metadata = await Image(src, IMAGE_OPTIONS);
  const variants = metadata[format];

  if (!variants || variants.length === 0) {
    throw new Error(`Kein ${format} für ${src} erzeugt`);
  }

  return variants[variants.length - 1].url;
}

module.exports = function (eleventyConfig) {
  // Register image shortcodes for responsive images
  eleventyConfig.addNunjucksAsyncShortcode('image', imageShortcode);
  eleventyConfig.addNunjucksAsyncShortcode('imageUrl', imageUrlShortcode);

  // Passthrough copy for static assets
  // CSS directory includes all modules subdirectories (e.g., css/modules/*.css)
  eleventyConfig.addPassthroughCopy('src/css');
  eleventyConfig.addPassthroughCopy('src/js');

  // Nur die Bilder kopieren, die direkt aus CSS oder HTML referenziert werden.
  // Galerie und Porträts laufen ausschließlich über den image-Shortcode und
  // müssen daher nicht zusätzlich im Original mit ausgeliefert werden.
  eleventyConfig.addPassthroughCopy('src/images/site');

  eleventyConfig.addPassthroughCopy({
    'node_modules/glightbox/dist/css/glightbox.min.css': 'vendor/glightbox/glightbox.min.css',
    'node_modules/glightbox/dist/js/glightbox.min.js': 'vendor/glightbox/glightbox.min.js',
  });

  // Favicon files
  eleventyConfig.addPassthroughCopy('src/favicon.svg');
  eleventyConfig.addPassthroughCopy('src/favicon.ico');
  eleventyConfig.addPassthroughCopy('src/apple-touch-icon.png');
  eleventyConfig.addPassthroughCopy('src/favicon-32x32.png');
  eleventyConfig.addPassthroughCopy('src/favicon-16x16.png');
  eleventyConfig.addPassthroughCopy('src/site.webmanifest');
  eleventyConfig.addPassthroughCopy('src/CNAME');

  // Return the configuration object
  return {
    // Template formats to process
    templateFormats: ['njk', 'md', 'html'],

    // Default template engine for Markdown files
    markdownTemplateEngine: 'njk',

    // Default template engine for HTML files
    htmlTemplateEngine: 'njk',

    // Die Seite läuft unter der eigenen Domain rita-tomforde.de,
    // daher kein Unterverzeichnis-Präfix.
    pathPrefix: '/',

    // Directory configuration
    dir: {
      input: 'src',
      output: '_site',
      includes: '_includes',
      data: '_data',
    },
  };
};
