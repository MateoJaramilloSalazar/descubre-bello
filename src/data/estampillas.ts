/**
 * Catálogo de las 24 estampillas impresas (ilustraciones 01–24 del kit).
 * Nombres según la hoja de estampillas definitiva (PDF entregado por el cliente).
 * Frases cortas: datos de src/data/ferrocarril.json; la 23 se completó con
 * fuentes públicas (Marco Fidel Suárez nació en Hatoviejo en 1855 y fue
 * presidente de 1918 a 1921).
 */
export interface EstampillaCatalogo {
  numero: number;
  nombre: string;
  frase: string;
  src: string;
  /** Versión de 480 px para tamaños pequeños (scripts/optimizar-imagenes.py). */
  src480: string;
}

const lista: Array<[number, string, string, string]> = [
  [
    1,
    "El Templete\nde Fátima",
    "01-el-templete-de-fatima",
    "Ermita de Sabanalarga donde la comunidad de San Félix se reunía antes de tener iglesia.",
  ],
  [
    2,
    "Biblioteca Marco\nFidel Suárez",
    "02-biblioteca-marco-fidel-suarez",
    "Abrió en 1949; hoy guarda una sala arqueológica.",
  ],
  [
    3,
    "Bulevar de\nla Cultura",
    "03-bulevar-de-la-cultura",
    "Corredor peatonal que une el Parque Santander con el Parque Andrés Bello.",
  ],
  [
    4,
    "Parque de Artes\ny Oficios",
    "04-parque-de-artes-y-oficios",
    "Antiguos talleres del Ferrocarril de Antioquia, hoy espacio para las artes.",
  ],
  [
    5,
    "Iglesia de\nSan Félix",
    "05-iglesia-de-san-felix",
    "Levantada desde 1956 con trabajo vecinal y aportes de la comunidad.",
  ],
  [
    6,
    "Plaza de Mercado\nde Bello",
    "06-plaza-de-mercado-de-bello",
    "Lugar de abasto e intercambio; aquí se encuentra el miguelucho.",
  ],
  [
    7,
    "Iglesia\ndel Rosario",
    "07-iglesia-del-rosario",
    "Frente al Parque Santander, con su Casa Cural y su cripta.",
  ],
  [
    8,
    "Parque\nAndrés Bello",
    "08-parque-andres-bello",
    "Lugar de encuentro y arte urbano junto al monumento a Marco Fidel Suárez.",
  ],
  [
    9,
    "Museo Choza\nMarco Fidel Suárez",
    "09-museo-choza-marco-fidel-suarez",
    "La casa natal del expresidente, de bahareque y techo de paja.",
  ],
  [
    10,
    "Cerro\ndel Ángel",
    "10-cerro-del-angel",
    "Casa de la Cultura que conserva la Portada del Silencio del antiguo Calvario.",
  ],
  [
    11,
    "Capilla de\nHato Viejo",
    "11-capilla-de-hato-viejo",
    "Capilla histórica rodeada por La Ronda.",
  ],
  [12, "Parque\nSantander", "12-parque-santander", "La plaza de Hatoviejo, demarcada en 1796."],
  [
    13,
    "Queso campesino\nde hoja",
    "13-queso-campesino-de-hoja",
    "Quesito envuelto en hoja de achira, saber lechero de San Félix.",
  ],
  [
    14,
    "Festival del Baile\nBravo y la Rumba",
    "14-festival-del-baile-bravo-y-la-rumba",
    "Baile bravo, rumba y danzas tradicionales como la redova.",
  ],
  [
    15,
    "Festival Internacional\ndel Tango",
    "15-festival-internacional-del-tango",
    "El tango en su música, su canto y su baile.",
  ],
  [16, "Festibello", "16-festibello", "Nació en 1972 como una iniciativa musical en Fontidueño."],
  [
    17,
    "Unidad Deportiva\nTulio Ospina",
    "17-unidad-deportiva-tulio-ospina",
    "Su coliseo abrió en 1978 con los Juegos Centroamericanos y del Caribe.",
  ],
  [
    18,
    "Fiestas del\nCerro Quitasol",
    "18-fiestas-del-cerro-quitasol",
    "Celebración municipal en escenarios urbanos y rurales.",
  ],
  [
    19,
    "Cerro\nQuitasol",
    "19-cerro-quitasol",
    "Guarda tramos empedrados del antiguo Camino de Corrales.",
  ],
  [
    20,
    "Cascada\nChorro del Hato",
    "20-cascada-de-chorrolato",
    "Una de las caídas de la quebrada El Hato, en la vereda Potrerito.",
  ],
  [
    21,
    "Camino de\nCorrales",
    "21-camino-de-corrales",
    "Camino empedrado que iba de Niquía a San Pedro de los Milagros.",
  ],
  [22, "Piamonte", "22-piamonte", "Área protegida urbana que alberga la Casa Piamonte."],
  [
    23,
    "Escultura a Marco\nFidel Suárez",
    "23-escultura-a-marco-fidel-suarez",
    "Homenaje al presidente nacido en Hatoviejo en 1855, que gobernó entre 1918 y 1921.",
  ],
  [
    24,
    "Paisaje campesino\nde San Félix",
    "24-paisaje-campesino-de-san-felix",
    "Fincas lecheras, potreros y caminos veredales.",
  ],
];

export const ESTAMPILLAS: readonly EstampillaCatalogo[] = lista.map(
  ([numero, nombre, archivo, frase]) => ({
    numero,
    nombre,
    frase,
    src: `/assets/ilustraciones/${archivo}.webp`,
    src480: `/assets/web/ilustraciones-480/${archivo}.webp`,
  }),
);

export function estampillaPorNumero(numero: number) {
  return ESTAMPILLAS.find((e) => e.numero === numero);
}
