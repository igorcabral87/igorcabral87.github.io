import type { Lang } from "@/lib/i18n";

type Description = readonly [en: string, pt: string];
const descriptions: Record<string, Record<string, Description>> = {
  anina: {
    "00.webp": ["Anina wordmark over a green leaf covered in water droplets", "Logotipo Anina sobre uma folha verde com gotas de água"],
    "06.webp": ["Anina wordmark on a black business card", "Logotipo Anina em um cartão de visita preto"],
    "07.webp": ["Anina signage on a dark storefront", "Letreiro Anina em uma fachada escura"],
    "08.webp": ["Anina branding on clothing tags", "Marca Anina em etiquetas de roupa"],
    "09.webp": ["Green Anina wordmark inside a black packaging box", "Logotipo Anina verde dentro de uma caixa de embalagem preta"],
    "10.webp": ["Anina social media profile mockup on a smartphone", "Simulação do perfil de redes sociais da Anina em um celular"],
  },
  "tatiana-queiroz-logo-design": {
    "00.png": ["Tatiana Queiroz branded tote bag carried outdoors", "Ecobag da Tatiana Queiroz sendo carregada ao ar livre"],
    "01.png": ["Orange Tatiana Queiroz logo with a floral symbol", "Logotipo laranja da Tatiana Queiroz com símbolo floral"],
    "04.png": ["Tatiana Queiroz logo applications across brand colors", "Aplicações do logotipo Tatiana Queiroz nas cores da marca"],
    "05.png": ["Tatiana Queiroz branded paper bag in a shopping basket", "Sacola de papel da Tatiana Queiroz em uma cesta de compras"],
    "06.png": ["Yellow Tatiana Queiroz branded travel cup", "Copo de viagem amarelo com a marca Tatiana Queiroz"],
  },
  pikamagik: {
    "mockup_5.jpg": ["Purple and lime PikaMagik logo on a dark quilted jacket", "Logotipo PikaMagik roxo e verde-lima em uma jaqueta escura acolchoada"],
    "01.png": ["PikaMagik logo variations in purple, yellow, lime and black", "Variações do logotipo PikaMagik em roxo, amarelo, verde-lima e preto"],
    "02.png": ["PikaMagik logo sticker on a brown paper parcel", "Adesivo do logotipo PikaMagik em um pacote de papel pardo"],
    "03.png": ["Colorful PikaMagik logo stickers on a laptop", "Adesivos coloridos do logotipo PikaMagik em um notebook"],
    "04.png": ["Purple and lime PikaMagik logo on a dark quilted jacket", "Logotipo PikaMagik roxo e verde-lima em uma jaqueta escura acolchoada"],
    "05.png": ["Green beverage can with the PikaMagik wordmark", "Lata de bebida verde com o logotipo PikaMagik"],
  },
  "cla-da-mata": {
    "01.png": ["Clã da Mata logo and outdoor icons over an aerial forest view", "Logotipo Clã da Mata e ícones de atividades ao ar livre sobre uma vista aérea de floresta"],
    "02.png": ["Clã da Mata branded round keyring on a backpack", "Chaveiro redondo da Clã da Mata sobre uma mochila"],
    "03.png": ["Clã da Mata social media profile mockup on a smartphone", "Simulação do perfil de redes sociais da Clã da Mata em um celular"],
    "04.png": ["Green Clã da Mata wristband worn while holding a backpack", "Pulseira verde da Clã da Mata no pulso de uma pessoa segurando uma mochila"],
  },
  startech: {
    "06.jpg": ["Yellow and white Startech business cards with the black logo", "Cartões de visita Startech amarelo e branco com o logotipo preto"],
    "02.png": ["White Startech horizontal and stacked logos on black", "Logotipos Startech branco, horizontal e empilhado, sobre preto"],
    "03.png": ["Black Startech horizontal and stacked logos on white", "Logotipos Startech preto, horizontal e empilhado, sobre branco"],
    "04.png": ["Yellow Startech horizontal and stacked logos on black", "Logotipos Startech amarelo, horizontal e empilhado, sobre preto"],
    "05.jpg": ["Yellow Startech banner outside a glass-fronted building", "Bandeira amarela da Startech diante de um edifício com fachada de vidro"],
    "07.jpg": ["Yellow Startech branded key strap with a metal clip", "Chaveiro de alça amarelo da Startech com mosquetão metálico"],
  },
  "steadfast-solace": {
    "01.png": ["Steadfast Solace script logo and botanical emblem on a light background", "Logotipo manuscrito Steadfast Solace e símbolo botânico sobre fundo claro"],
  },
  "market-square": {
    "01.png": ["White Market Square horizontal and stacked wordmarks on orange", "Logotipos Market Square branco, horizontal e empilhado, sobre laranja"],
    "02.png": ["Market Square social media layouts featuring food photography", "Layouts de redes sociais da Market Square com fotografias de alimentos"],
    "03.png": ["Market Square food illustration pattern on a red background", "Padrão de ilustrações de alimentos da Market Square sobre fundo vermelho"],
    "04.png": ["Market Square wordmark variations across the brand color palette", "Variações do logotipo Market Square na paleta de cores da marca"],
  },
  "bites-by-sweden": {
    "bites-by-sweden-01.webp": ["Hand holding a pink Bites by Sweden candy pouch under Just Flavor lettering", "Mão segurando um pacote rosa de doces Bites by Sweden abaixo do texto Just Flavor"],
    "bites-by-sweden-02.webp": ["Hands holding a yellow bowl of Bites by Sweden gummies with Upgrade Your Snack lettering", "Mãos segurando uma tigela amarela de gomas Bites by Sweden com o texto Upgrade Your Snack"],
    "bites-by-sweden-03.webp": ["Four colorful Bites by Sweden candy pouches on yellow under Zero lettering", "Quatro pacotes coloridos de doces Bites by Sweden sobre amarelo abaixo do texto Zero"],
  },
};

/** Key descriptions to the actual media file, never its gallery position. */
export function projectMediaAlt(project: { slug: string; title: string }, src: string, lang: Lang): string {
  const url = new URL(src, "https://igorcabral.com");
  const path = url.searchParams.get("path") ?? url.pathname;
  const filename = path.split("/").at(-1) ?? "";
  const entries = descriptions[project.slug];
  const match = entries?.[filename] ?? Object.entries(entries ?? {}).find(([key]) => filename.endsWith(`-${key}`))?.[1];
  if (match) return match[lang === "pt" ? 1 : 0];
  if (/\.(mp4|webm)$/i.test(path)) {
    return lang === "pt" ? `Animação do projeto ${project.title.trim()}` : `Animation from the ${project.title.trim()} project`;
  }
  return lang === "pt" ? `Apresentação visual do projeto ${project.title.trim()}` : `Visual presentation of the ${project.title.trim()} project`;
}