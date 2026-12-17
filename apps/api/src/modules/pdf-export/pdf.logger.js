import { logger } from '../../lib/logger.js';

/**
 * Winston child logger scoped to the pdf-export module.
 */
export const pdfLogger = logger.child({ module: 'pdf-export' });

export default pdfLogger;
