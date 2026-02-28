export interface NavLink {
	label: string;
	href: string;
}

export interface VortexCard {
	src: string;
	alt: string;
	angle: number;
	speed: number;
	radius: number;
	scale: number;
	opacity: number;
}

export interface FloatingCard {
	src: string;
	alt: string;
	rotation: number;
	position: { top: string; left: string };
	size: 'sm' | 'md' | 'lg';
}

export type Theme = 'dark' | 'light';

export const CYCLING_WORDS: string[] = [
	'letters',
	'memoirs',
	'secrets',
	'confessions',
	'chronicles'
];

export const NAV_LINKS: NavLink[] = [
	{ label: 'Features', href: '#features' },
	{ label: 'Pricing', href: '#pricing' },
	{ label: 'About', href: '#about' }
];

export const FLOATING_CARDS: FloatingCard[] = [
	{ src: '/images/landing/card-1.svg', alt: 'Note card', rotation: -6, position: { top: '12%', left: '8%' }, size: 'md' },
	{ src: '/images/landing/card-2.svg', alt: 'Note card', rotation: 4, position: { top: '18%', left: '78%' }, size: 'lg' },
	{ src: '/images/landing/card-3.svg', alt: 'Note card', rotation: -3, position: { top: '65%', left: '5%' }, size: 'sm' },
	{ src: '/images/landing/card-4.svg', alt: 'Note card', rotation: 7, position: { top: '70%', left: '82%' }, size: 'md' },
	{ src: '/images/landing/card-5.svg', alt: 'Note card', rotation: -5, position: { top: '40%', left: '88%' }, size: 'sm' },
	{ src: '/images/landing/card-6.svg', alt: 'Note card', rotation: 3, position: { top: '45%', left: '3%' }, size: 'lg' }
];

/** Quotes that appear floating in the fog */
export const FOG_QUOTES: string[] = [
	'"One ought, every day at least, to hear a little song, read a good poem..."',
	'"I never travel without my diary."',
	'"The life of every man is a diary."',
	'"Fill your paper with the breathings of your heart."',
	'"A word after a word after a word is power."'
];

/** Victorian ornament SVG path for decorative borders */
export const ORNAMENT_PATH = 'M0,10 Q5,0 10,10 Q15,20 20,10 Q25,0 30,10 Q35,20 40,10';

const TAU = Math.PI * 2;
const SRCS = [
	'/images/landing/card-1.svg',
	'/images/landing/card-2.svg',
	'/images/landing/card-3.svg',
	'/images/landing/card-4.svg',
	'/images/landing/card-5.svg',
	'/images/landing/card-6.svg'
];

function c(angle: number, speed: number, radius: number, scale: number, opacity: number, si: number): VortexCard {
	return { src: SRCS[si % 6], alt: 'Note card', angle, speed, radius, scale, opacity };
}

export const VORTEX_CARDS: VortexCard[] = [
	c(0,            0.35, 1.6,  0.8,  0.6,  0),
	c(TAU*0.1,      0.38, 1.55, 0.75, 0.55, 1),
	c(TAU*0.2,      0.33, 1.65, 0.7,  0.52, 2),
	c(TAU*0.3,      0.36, 1.58, 0.78, 0.58, 3),
	c(TAU*0.4,      0.34, 1.62, 0.72, 0.54, 4),
	c(TAU*0.5,      0.37, 1.56, 0.76, 0.56, 5),
	c(TAU*0.6,      0.32, 1.68, 0.68, 0.5,  0),
	c(TAU*0.7,      0.39, 1.54, 0.8,  0.6,  1),
	c(TAU*0.8,      0.35, 1.6,  0.74, 0.53, 2),
	c(TAU*0.9,      0.36, 1.57, 0.77, 0.57, 3),
	c(TAU*0.05,     0.45, 1.3,  0.65, 0.48, 4),
	c(TAU*0.16,     0.48, 1.35, 0.62, 0.45, 5),
	c(TAU*0.27,     0.43, 1.28, 0.68, 0.5,  0),
	c(TAU*0.38,     0.47, 1.32, 0.6,  0.44, 1),
	c(TAU*0.49,     0.44, 1.36, 0.66, 0.47, 2),
	c(TAU*0.6,      0.46, 1.29, 0.63, 0.46, 3),
	c(TAU*0.71,     0.42, 1.34, 0.67, 0.49, 4),
	c(TAU*0.82,     0.49, 1.31, 0.61, 0.43, 5),
	c(TAU*0.93,     0.44, 1.33, 0.64, 0.47, 0),
	c(TAU*0.03,     0.58, 1.05, 0.55, 0.38, 1),
	c(TAU*0.155,    0.62, 1.1,  0.52, 0.36, 2),
	c(TAU*0.28,     0.56, 1.02, 0.58, 0.4,  3),
	c(TAU*0.405,    0.6,  1.08, 0.5,  0.35, 4),
	c(TAU*0.53,     0.57, 1.12, 0.56, 0.39, 5),
	c(TAU*0.655,    0.63, 1.04, 0.53, 0.37, 0),
	c(TAU*0.78,     0.55, 1.09, 0.57, 0.4,  1),
	c(TAU*0.905,    0.61, 1.06, 0.51, 0.36, 2),
	c(TAU*0.07,     0.75, 0.78, 0.44, 0.3,  3),
	c(TAU*0.21,     0.8,  0.82, 0.42, 0.28, 4),
	c(TAU*0.35,     0.72, 0.75, 0.46, 0.32, 5),
	c(TAU*0.49,     0.78, 0.8,  0.4,  0.27, 0),
	c(TAU*0.63,     0.74, 0.84, 0.45, 0.31, 1),
	c(TAU*0.77,     0.82, 0.76, 0.43, 0.29, 2),
	c(TAU*0.91,     0.76, 0.81, 0.41, 0.28, 3),
	c(TAU*0.0,      0.95, 0.52, 0.34, 0.22, 4),
	c(TAU*0.17,     1.0,  0.55, 0.32, 0.2,  5),
	c(TAU*0.33,     0.92, 0.5,  0.36, 0.24, 0),
	c(TAU*0.5,      1.05, 0.54, 0.3,  0.19, 1),
	c(TAU*0.67,     0.97, 0.48, 0.35, 0.23, 2),
	c(TAU*0.83,     1.02, 0.52, 0.33, 0.21, 3),
	c(TAU*0.1,      1.3,  0.3,  0.22, 0.12, 4),
	c(TAU*0.3,      1.35, 0.26, 0.2,  0.1,  5),
	c(TAU*0.5,      1.25, 0.32, 0.24, 0.14, 0),
	c(TAU*0.7,      1.4,  0.24, 0.18, 0.09, 1),
	c(TAU*0.9,      1.28, 0.28, 0.21, 0.11, 2),
];
