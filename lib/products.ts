// File Path: src/lib/products.ts

import type { Product } from './types';

export const PRODUCTS: Product[] = [
    { id: 1, name: 'Hydro Boost Water Gel', brand: 'Neutrogena', tags: ['hydration', 'oily', 'combination'], description: 'A light water-gel that provides intense hydration.' },
    { id: 2, name: 'Salicylic Acid Cleanser', brand: 'The Ordinary', tags: ['acne', 'oily', 'blackheads', 'blemishes'], description: 'Gently exfoliates and helps clear blemishes.' },
    { id: 3, name: 'CeraVe Hydrating Cleanser', brand: 'CeraVe', tags: ['hydration', 'dry', 'sensitive', 'normal'], description: 'A gentle, non-foaming cleanser for normal to dry skin.' },
    { id: 4, name: 'La Roche-Posay Anthelios SPF 50', brand: 'La Roche-Posay', tags: ['pigmentation', 'sensitive', 'dry', 'oily', 'normal', 'combination'], description: 'High-protection sunscreen for sensitive skin.' },
    { id: 5, name: 'Effaclar Duo+ Acne Treatment', brand: 'La Roche-Posay', tags: ['acne', 'blemishes', 'oily'], description: 'Dual action acne spot treatment.' },
    { id: 6, name: 'Vitamin C Brightening Serum', brand: 'TruSkin', tags: ['pigmentation', 'dull', 'fine lines', 'dark spots'], description: 'Helps brighten skin tone and reduce dark spots.' },
];

