/**
 * رموز الحقن — مفاتيح موحدة لكل المزودين،
 * وكل حالة استخدام تُبنى بمصنع صريح في جذر التركيب.
 */
export const APP_CONFIG = Symbol('APP_CONFIG');
export const CLOCK = Symbol('CLOCK');
export const ID_GENERATOR = Symbol('ID_GENERATOR');
export const REQUEST_REPOSITORY = Symbol('REQUEST_REPOSITORY');
export const PLEDGE_REPOSITORY = Symbol('PLEDGE_REPOSITORY');
